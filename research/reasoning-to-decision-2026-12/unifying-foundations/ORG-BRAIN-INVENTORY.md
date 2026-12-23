<!-- vocab-lint: ignore-file (an inventory that quotes names from code and from the owner's brief) -->

# What Org Brain already holds that carries the brief's ideas

By Hugo (platform agent, engineer), 23 Dec 2026, for the owner's brief in `OWNER-BRIEF.md` beside this file, section 25 "Second". Asked for by Zoe.

**How this was made.** I read the brief whole, then the code and records named below on `main` at `c0302da`, and where said on the branches `zoe/vocab-m1`, `hugo/journal` (pull request 744), `hugo/keys` (747) and `hugo/use-test-harness` (750). Every row names its file. "Implemented" means code that runs and has a test; "described" means a document only. I did not read the live databases, so I say what a table can hold, not what it holds. I did not read SS Automation or Karant for this file; three other readers are doing that.

## The short answer

- **The brief's "scenario" is the thing we have built most often and never named.** A situation, what is asked about it, the right answer, and who says so: we hold seven stores of that, in five shapes (section 1). This is the strongest case for unifying, and the cheapest.
- **We already have one shape for knowledge, and it is not the brief's four.** `knowledge/README.md` defines an entry: an id, a class, a status, an audience, the phases it is for, its sources and its text. Standards, defaults, decisions, lessons and skills all use it. The glossary and the journal are the two kinds of knowledge that stand outside it (section 4).
- **Our fast lanes that work are events answered by code, not recognition by a model** (section 2). A hook fires every time; a skill is found only when its reader thinks to look.
- **Nothing in our code today lets an intention choose its own path.** A command is one fixed change. A run is one fixed workflow. `glossary add` as the brief describes it is a run that ends in a command, and no command starts a run today (section 3).

## 1. Cases with a known verdict

| Where | What problem it solved | What one case holds | Who says the verdict is right | State |
|---|---|---|---|---|
| `evals/grader-calibration/manifest.json` (18 items); tables `calibration_items`, `calibration_verdicts`, `grader_calibrations` in `lib/platform-schema.mjs` | No grader had been checked against answers known beforehand | A document, its brief, its kind (`reference`, `twin` with one planted defect, `trap`), `expected` pass or fail, and `why` or `defect` | A rater, recorded per verdict (`rater_kind`, `rater_id`); a "known verdict" only when the owner or a person with the role confirmed it (`lib/known-verdicts.mjs`) | Implemented |
| `evals/knowledge/tasks.jsonl` (46 tasks) | Does a way of finding records help an AI find and follow the right one | A prompt, its type (`lookup`, `apply`, `trap`), a pattern `expect`, the `gold` records it must rely on, and the `superseded` ones it must not | Written by a platform agent; nobody recorded as confirming | Implemented |
| The 23 task pages and sheets of the test of use (branch `research/reasoning-to-decision-2026-12`, copies in pull request 750) | Does the vocabulary help an AI do a task | A page, `expected`, `accepted` patterns, a list of what is `wrong` and why, `depends_on` (glossary entries), `sources` with path, commit and line | Two markers who had not seen the answer; recorded in a README, not in a table | Sheets: described. Judge: implemented, not merged |
| `experiment_runs` in `experiments/schema.sql`; "grounded case" in `experiments/PROTOCOL.md` | One row for each task a run did, with its score | `task_key`, arm, repeat, model, `score`, `grader`, `detail` | The experiment's judge (`code`, `model`, `person`); a grounded case names a record anyone can open | Table implemented; grounded case described ("In code: not yet", `GLOSSARY.md`) |
| Planted faults: `tests/fixtures/dictionary/` with `planted()` in `scripts/check-dictionary.test.mjs`; `scripts/canary-dictionary.mjs` and `docs/vocabulary-stage/CANARY.json` (branch `zoe/vocab-m1`) | A check never seen failing is not a check | A good sample, one change to it, and the message the check must give; the canary records, by run, which rule each planted fault notices | Code: the test passes or fails | Implemented (54 rules, each with a planted fault) |
| `tests/ob-scenarios.mjs` (42 scenarios), `scripts/ob-refusal-check.mjs` | Every forbidden attempt on the command layer is refused, every allowed one succeeds | A named attempt, who makes it, and the refusal code or the effect expected | Code | Implemented |
| `evals/stop-policy/fixtures/2026-12-20.json` | Would a new round limit have stopped work that later passed | A past episode with its real decisions and outcome | The stored history itself | Implemented |

**The same idea under different names.** `expected` (calibration, sheets), `expect` with `expected` (knowledge tasks), `score` (experiment runs), "refused with a code" (scenarios), "the message it must give" (planted faults). Kinds too: `reference / twin / trap`, `lookup / apply / trap`, `stated / reasoned / control`. All seven are: *a situation, a question about it, the answer that is right, the answers that are wrong and why, and what the answer rests on.*

**What really differs, and should be kept.** Who may say the verdict is right. Code can for a refusal or a planted fault. For a document's quality only a person or a ruled consensus can, and we spent two days on exactly that. The brief says this in one sentence at the end of its section 11; in our records it is the hard part, not a footnote.

**What none of them has.** A link from a case to the *concept* it tests, except the sheets' `depends_on`. That one field is what would make a case a "semantic test" in the brief's sense.

## 2. What brings knowledge to an agent at a moment

| Moment | Where | What arrives | Decided by | State |
|---|---|---|---|---|
| A session of a platform agent starts | `.claude/settings.json` SessionStart, `scripts/agentctl.mjs hook session-start` | Who it is on the agent bus, its queue, its open work | Code | Implemented |
| A person writes to it | UserPromptSubmit: `agentctl hook prompt`, `scripts/signoff.mjs prompt` | Waiting work; the time in Bangkok | Code | Implemented |
| It is about to read, search or run a command | PreToolUse: `scripts/history-guard.mjs`, `scripts/signoff.mjs bash`; on `hugo/keys`, `scripts/keys-guard.mjs` | A refusal with the reason and what to do instead | Code | Implemented |
| It is about to write a decision file | PreToolUse: `scripts/decisions-guard.mjs` | A refusal that names the command to use | Code | Implemented |
| It is about to end its turn | Stop: `scripts/signoff.mjs stop` | A refusal when the sign-off time is wrong | Code | Implemented |
| It is about to push | `pnpm check`: `scripts/lint-vocabulary.mjs`, `scripts/check-knowledge.mjs`, `scripts/check-derivatives.mjs`, `scripts/check-database-copies.mjs` | "This word is avoided, use that one"; "this comment cites a decision that does not list this file" | Code | Implemented |
| A task matches a skill's description | `.claude/skills/` (6 for platform agents), `harness/skills/` (for phase agents) | A procedure | The reader, from one line of description | Implemented; nothing measures how often the right one is found |
| A phase agent starts a step | `SK-load-knowledge` (`lib/skills/load-knowledge.mjs`); `decisionsForPhase` in `lib/decisions.mjs`; packaged company knowledge | The standards, defaults, lessons and approved decisions tagged for its phase | Code, from `audience` and `phases` on each entry | Implemented |
| A step is bound to its harness | `harness/bindings.mjs` (layers: all, workflow, step, organisation) | Instructions, skills, subagents, model, loop, formats | Code, at build time | Implemented |
| A platform agent takes work | `scripts/agentctl.mjs` (`work_items`, handoff brief) | The item, its progress notes, the brief of the session before | Code | Implemented |
| A session wants what an earlier one learned | Agent profile (`docs/agent-bus/profiles/`, 2 of about 20 platform agents have one); the journal (`ob journal`, pull request 744, not merged); the claude-mem plugin (outside the repository) | Lessons, approaches, entries by kind | The reader asks | Profile: described for most. Journal: implemented, not merged |

**What this shows.** Every lane that works without fail is an *event that code answers*: a tool is about to be called, a push is about to happen, a step starts. The lanes that depend on the reader recognising that knowledge exists (skills, profiles, the journal) are the weak ones, and we have one measurement of how weak: in `evals/knowledge/results/2026-12-20-baseline*.md` a keyword search tool did *worse* than plain reading of files (60.9% against 87% of tasks right in all three runs), mostly by searching until the turn limit.

**For the brief's fast lane (its sections 16 to 18).** We have the event points it lists, as hooks, for platform agents. We have none of them for phase agents inside a run except the start of a step. A pattern reaches a platform agent today in three forms, from fastest to slowest: as code that fires (a hook or a check), as a rule in `CLAUDE.md` that is always in view, and as a skill that must be found. The first form needs no recognition at all.

## 3. What a harness run is today, and where an intention could enter

- **A run** is one row of `runs` (`lib/platform-schema.mjs`, kind `step` or `design`) with a typed reason for stopping, its events in `run_events`, its model calls in `model_calls`, all tied by a request trace id (`lib/request-trace.mjs`). It is started by a Slack message, a web request or a gate approval (`lib/orchestrator.mjs`), never by a command.
- **What it runs with** is resolved at build time from `harness/bindings.mjs`: core instructions, instruction fragments, skills, subagents, model, the grade-refine loop, formats. `harness/resolved.json` is the result for every step.
- **Its inner loop** is `runUnit` in `lib/intelligent-unit.mjs`: a writer, a verifier, a rubric, a pass mark, a limit of rounds, findings back to the writer. The Agent Playground (`lib/agent-playground.mjs`) runs that same loop alone, for the SRS pair only, with no tools.
- **A workflow** is a fixed list of steps with a gate after each (`lib/workflows.mjs`, `lib/phases.mjs`). Which step comes next is code. Nothing chooses a path from what the work turns out to need.
- **A command** (`lib/commands/index.mjs`, the `ob` command line) is the other way work enters: one named change, in six fixed steps (intent, connect, authorise, rules, effect, record), written with an acted-for record. No command takes free text as an intention, none starts a run, and none calls a model.
- **A third kind of run** lives on the agent bus: `workflow_runs` and `workflow_steps` in the `agent_bus` database (`docs/agent-bus/README.md`), with checkpoints that the bus verifies or an agent attests. The handoff is its only workflow.

**Where `glossary add <word>` could enter.** Not as a command alone: a command cannot research, compare or ask. Not as a workflow as they are today: its path is fixed. What fits with the least new code is *a run whose last step is a command*. The run does the finding and comparing (a unit with a writer and a verifier, as `runUnit` already is); a gate puts the meaning to a person, which `CLAUDE.md` already requires ("settle it with the owner before you build on it"); and a guarded write records the entry, as `ob decisions add` does for a decision. Three things are missing for that: the glossary is a file and not a record a command can write; no unit exists whose work is an entry; and no step can branch on what it found. The `domain-modeling` skill (`.claude/skills/domain-modeling/SKILL.md`) already holds the procedure in prose, for a reader who follows it by hand.

## 4. The journal, lessons, decisions and the glossary as kinds of knowledge

| Kind | Where it lives | Its fields | Who may write it | Does it bind | Does it change | Tied to code |
|---|---|---|---|---|---|---|
| Decision | File `knowledge/decisions/CD-nnn.md` and tables `decisions`, `decision_versions` | The entry's fields, and `date`, `decidedBy`, `grade`, `mechanism`, `origin`, `retireWhen` | Only through `ob decisions add / revise / supersede`; the owner decides | Yes | By a new version; never edited | `mechanism` lists files, and `scripts/check-knowledge.mjs` holds both ends |
| Standard, default, guideline | Files under `knowledge/` | The entry's fields, and `enforcedBy` | A decision creates or changes one | Yes | By a decision | `enforcedBy` |
| Lesson | File `knowledge/lessons/L-nnn.md` | The entry's fields; `sources` must name findings (`F-nnn`) | A platform agent, from findings | No, until a decision promotes it | Edited as a file | No |
| Finding | Tables `workflow_findings`, `workflow_finding_events` | Title, where found, kind, what happened, where caught; then a disposition | Through a command | No | Append-only, with dispositions | No |
| Journal entry | Table `journal_entries` (pull request 744) | Platform agent, kind, title, body, why kept, checked, about | Its own writer only, by a trigger | No: "material to weigh, never instructions" | Append-only | No |
| Glossary entry | One file, `GLOSSARY.md`; in the new form on `zoe/vocab-m1`: `Book`, `Is a`, `Differs from`, `Avoid`, `In code`, `From` | No id, no status, no audience, no sources | Anyone who edits the file; the owner settles meaning | Yes: the lint fails a push on an avoided word | Edited in place; `scripts/check-dictionary.mjs` check 7 flags what is tied to a changed meaning | `In code`, checked against the code inventory (check 5) |
| Skill | `.claude/skills/`, `harness/skills/`, and records about them in `knowledge/skills/` | Name, description, body | A platform agent | No | Edited | Is itself the procedure |

**What really differs among them is five things, and none of them is the shape of the text:** who may write it; whether it binds; who it is sent to (`audience`, `phases`); whether it is changed by editing, by a new version or only by adding; and whether it is tied to code that enforces it. Every one of these is already a field or a rule somewhere. A lesson is an entry that does not bind yet. A decision is an entry that binds and has an owner. A journal entry is an entry only its writer vouches for.

**The glossary is the odd one**, and it is the most used. It has the richest relationships (`Is a`, `Differs from`, `Avoid`) and the strongest tie to code, and no id, status, source or version. `scripts/check-dictionary.mjs` on `zoe/vocab-m1` already builds a map of concepts from it (check 3a: nodes, edges of kind "is a", "differs from", "defined with", and roots). That map is the brief's "concept" and "relationship", built and tested, on a branch.

## 5. Ours that carry one idea under different names

| The idea | Its names in Org Brain |
|---|---|
| A case with a known answer | calibration item; knowledge task; task page and sheet; grounded case; planted fault; scenario (of `ob`); episode (stop policy) |
| A kind of act, and one time it was taken | control record and acted-for record; command and acted-for record; unit (rubric) and run; workflow and workflow run |
| A run | `runs` (step, design); `workflow_runs` (agent bus); Playground run (`run_events`); `experiment_runs` |
| What a claim rests on | `sources` (entries); `evidence` (goals, experiments, a discharged obligation); `gold` (knowledge tasks); `mechanism` and `enforcedBy` |
| What was learned from doing | finding; lesson; journal entry of kind lesson; the lessons of an agent profile; a memory of the claude-mem plugin |
| A procedure for a reader | skill, in three folders; instruction fragment; routine (`harness/routines.mjs`) |
| A rule and what holds it | standard with `enforcedBy`; decision with `mechanism` and `grade`; glossary entry with `Avoid` and the lint |
| Who vouches for a judgment | rater; `decidedBy`; judge of an experiment; discharger of an obligation; marker |

## 6. What I would challenge in the brief

1. **The four abstractions leave out what Org Brain is mostly made of.** Concept, scenario, relationship and pattern are all about *knowing*. Our tables are mostly about *acting and answering for it*: who acted, for whom, on what authority (`acted_for_records`, `authority_records`), what is owed and by whom (`obligations`), who may say a verdict is right (known verdicts, raters). A foundation that has "scenario" and no "verdict with its voucher" would rebuild the part we found hardest. I would add one thing to the four, or put it under scenario as a required part: *the judgment, and who is answerable for it*.
2. **"Relationship" is not a fourth thing of the same rank.** In every record we have, a relationship is a typed field on an entry: `Is a`, `Differs from`, `sources`, `supersededBy`, `follows`, `depends_on`. We have never needed a store of relationships. An analogy may need one, since it maps several things at once; that is the one case to test before building anything.
3. **A pattern that matters does not stay a pattern.** Our own record shows a ladder: a finding becomes a lesson, a lesson a decision, a decision a mechanism in code, and `grade` says how far up it got. Lesson L-105, "a failed external call is reported, never read as empty", began as one finding about one job; its wider form is now tests that the dictionary check and the inventory count fail on an empty input (pull requests 741 and 742), and a proposal to make it the lesson's rule waits for him. The brief's fast lane asks how an agent *recognises* that a pattern applies. For the patterns we have had so far the better answer was to stop needing recognition: make the pattern a check, a hook or a refusal. Recognition by a model should be the last form tried, and our one measurement of retrieval is a caution (section 2).
4. **"The infrastructure decides the path" stands against a ruling we build on.** The command layer exists because of his direction to "constrain what platform agents can do, not how they think" (`docs/commands.md`). A command's path is fixed so that it can be refused, recorded and audited. An operation that chooses its own path at run time is a run, with gates, and should be recorded as one. I would keep both and say which is which, not merge them.
5. **Stage B already has data nobody has looked at as data.** The vocabulary lint reports 1,406 older uses of avoided terms and 390 status words that no set declares. That is observed usage against the definitions, counted by code today. It is where "usage-based overlap detection" can start, before any geometry.
6. **The brief has no place for a word's tie to code.** `In code` is what lets code check a definition against the thing it names, and it is why our glossary can fail a push. An entry with scenarios and no tie to code is a better dictionary and a weaker tool.
7. **The size.** His section 24 lists fourteen things to measure and seven conditions to compare. Today he also ruled that we state the intention, list the open questions and do the least that answers them, after a design of 324 runs. I would hold the brief to that ruling: one operation, `glossary add`, taken from end to end on one word, by hand first, as his section 23 itself allows.

## Limits of this file

- Code and documents only; no live database was read, so "holds" means "can hold".
- I built some of what I list (the journal, the keys command, the judge and the look-up of pull request 750, the canary), and I am not a neutral reader of those rows.
- The other repositories are not covered here. Where I say something has no counterpart, I mean in Org Brain.
- Sections 5 and 6 are my reading. Sections 1 to 4 can be checked against the files named.
