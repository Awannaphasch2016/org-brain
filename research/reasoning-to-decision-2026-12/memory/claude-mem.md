# Claude-Mem

Paths without a prefix are relative to `/home/user/research-corpus/memory/thedotmack_claude-mem/`. I read the code; I did not run it. "Implemented", "tested", "demonstrated" and "proposed" are used as the brief defines them. "Tested" means a test exists in the repository, not that I ran it.

**Is the owner's understanding right?** Mostly. Claude-Mem does preserve what earlier sessions did. Three corrections:

1. It does not mainly show you a record of activity. A second AI model watches every tool call and writes short notes about it. Those notes are what later sessions see. The raw activity is also kept locally, but as backup evidence.
2. Since version 17.6.0 it also takes notes on the conversation itself: corrections, promises, frustration, unsupported claims.
3. It has a deliberate-write tool, `save_memory`. It is a side door, not the design. The project's own positioning text says so: "Other approaches ask someone to decide what's worth remembering ... Claude-Mem writes the notes itself" (`docs/story.md:29`).

And one fact about our own setup: **it is not installed on the machine I ran on** (see "In our environment").

## State

- Last commit 2026-12-22, version 17.18.1 (`package.json:3`). Our script installs 17.6.0. The local copy has one commit only, so I could not compare the two versions in code; statements about 17.6.0 come from the changelog.
- Licence: Apache-2.0. Open: the local system, the self-hosted server, the command line, and the sync service code (`services/sync-hub`, `services/sync-api`). Paid: the hosted service at cmem.ai, which offers syncing between machines at $12 a month after a 30-day trial (`README.md:146`), and team sharing ("TeamBrain").
- Size of the copy, 143 MB: 37 MB built plugin (27 MB of it scripts), 36 MB git data, 27 MB tests, 21 MB source, 15 MB documentation.
- Needs: Node, Bun, a small local web server (the "worker"), a SQLite file, and a model account for the note-taking. Search by meaning uses a small embedding model running locally (`src/services/vector/models.ts:85`). The self-hosted server version needs Postgres and a job queue instead (`docs/public/hosted-server.mdx`).

## What kind of memory it is, in one paragraph

It is a note-taker that sits beside the AI agent, plus a list of recent note titles shown when the next session starts. In the owner's terms it is chiefly **episodic**: dated notes and turn summaries, tied to a session and a project. It is partly **semantic**, because each note also holds stand-alone facts, but the facts are text inside a dated note, not a maintained set of current truths. It has small parts that are **autobiographical** (the conversation notes about how the AI agent and the person behaved) and **procedural** (rules suggested from past work, which a person approves). It has a **deliberate** path (`save_memory`, implemented and tested). It is NOT a graph of entities and relations, NOT a store that resolves contradictions, and NOT a profile of a person that is kept up to date.

## What it captures, and what triggers the capture

Everything automatic starts from Claude Code hooks (`plugin/hooks/hooks.json`). All implemented.

| Hook | What it does | Model call? |
|---|---|---|
| Setup (`:7`) | Version check and install | No |
| SessionStart (`:20`) | Starts the worker; puts the note list in front of the AI agent | No |
| UserPromptSubmit (`:64`) | Registers the session and stores the prompt. Can add related notes, off by default | No. The prompt travels with the next tool call (`CLAUDE_MEM_OBSERVE_BARE_PROMPTS` is `false`) |
| PostToolUse and PostToolUseFailure (`:80`, `:98`) | Hands over tool name, input and output for **every** tool, successful or failed | **Yes, one turn per event** |
| PreToolUse on reads and searches (`:116`) | Shows past notes about the file. Can **refuse** a full read of a large code file and point to the notes instead (`src/cli/handlers/file-context.ts:504`; on by default, `src/shared/SettingsDefaultsManager.ts:785`) | No |
| Stop (`:133`) | Asks for a summary of the turn, and for the conversation notes | **Yes, up to two** |
| SubagentStop (`:150`) | Records that a helper AI agent finished; copies its finished files | No |
| SessionEnd (`:167`) | Marks the session ended | No |

Left out: `ListMcpResourcesTool`, `SlashCommand`, `Skill`, `TodoWrite`, `AskUserQuestion` (`SettingsDefaultsManager.ts:667`), and Claude-Mem's own search tools, so that searching memory creates no new memory (`src/shared/memory-retrieval-tools.ts`). Skipping `Skill` and `AskUserQuestion` means that loading a skill, and a person's answer to a structured question, are not captured as tool events.

**Who decides what is worth keeping?** The hook sends nearly everything. The background model then returns one or more notes, or `<skip_summary reason="noise" />` (`src/sdk/prompts.ts`, `renderObservationPrompt`). The working AI agent is not consulted. The background model's instructions say that the watched session "does not know it is being observed" (`plugin/modes/code.json`, `observer_role`).

**The unit** is an "observation". A real one, copied from a test fixture (`tests/fixtures/media-v1/inference/observation-with-refs.xml`, attachment part omitted):

```xml
<observation>
  <type>discovery</type>
  <title>Settings page shows the sync toggle disabled</title>
  <subtitle>Screenshot of the dashboard settings panel</subtitle>
  <facts><fact>The Cloud sync toggle is rendered in the off position</fact></facts>
  <narrative>The first screenshot shows the settings panel with cloud sync disabled.</narrative>
  <concepts><concept>how-it-works</concept></concepts>
</observation>
```

- Work note types (`plugin/modes/code.json`): bugfix, feature, refactor, change, discovery, decision, security_alert, security_note, sensitive.
- Conversation note types (`src/shared/conversation-observation-types.ts`): insight, commitment, correction, frustration, pattern_recognition, emotional_signal, overconfidence.
- Turn summary: request, investigated, learned, completed, next steps, notes.

The conversation types overlap in **subject** with the owner's journal examples (a mistake, a connection between two things). The difference is the author: a background model reads one exchange from outside and guesses. It is told to record nothing for most exchanges.

**Deliberate writes by the AI agent:**
- `save_memory({text, title, project, metadata})`, a tool offered to the AI agent (`src/servers/mcp-server.ts:715`). It makes no model call and stores the text whole (`src/services/memory/save-memory.ts`). Tested: `tests/worker/manual-memory-source-scoping.test.ts`, `tests/worker/manual-memory-after-session-delete.test.ts`. It existed before 17.6.0 (it was reintroduced in 13.35.0, `docs/CHANGELOG.md:3208`).
- The standing instructions tell the AI agent to use it "for durable preferences, corrections, decisions, and reusable lessons" (`src/shared/memory-instructions.ts`).
- `work_state_write` keeps to-do lists and current state. It is not a journal.
- **There is no command-line command that writes a note.** The command list (`src/npx-cli/index.ts`) has `search`, `import` and `memory ingest` (which imports Claude Code's own memory files), but nothing like `save "text"`. The worker does accept a web request, `POST /api/memory/save` (`src/services/worker/http/routes/MemoryRoutes.ts:34`), so a thin command could call it.

## How it stores

One SQLite file, `~/.claude-mem/claude-mem.db`. Main tables:

| Table | Holds | Where |
|---|---|---|
| `sdk_sessions` | One row per session, with project and source tool | `src/services/sqlite/SessionStore.ts:1539` |
| `observations` | The notes. Later columns add title, subtitle, facts, narrative, concepts, files, model used, repeat dates, helper identity, git commit, free metadata | `SessionStore.ts:1559`, `:1896-1902`, `:2381`, `:2753`, `:3083-3086`, `:3226` |
| `session_summaries` | Turn summaries | `SessionStore.ts:1575` |
| `tool_uses` | The original tool input and output | `src/services/sqlite/tool-uses.ts:164` |
| `transcript_segments` | The words said by each side, per turn | `src/services/sqlite/transcript-segments.ts:42` |
| `transcript_events` | Compressed archive of whole turns (added in 17.14.0, on by default) | `src/services/sqlite/transcript-archive.ts:60` |
| `work_state_entries` | To-do lists and state | `src/services/sqlite/work-state.ts:42` |
| `observations_fts`, `search_vectors` | Keyword and meaning indexes | `src/services/sqlite/SessionSearch.ts:357`, `src/services/sqlite/search-vectors.ts:40` |

There are no entity or relation tables. The self-hosted server stores notes in Postgres by team and project (`src/storage/postgres/schema.ts:398`).

A deliberate note goes into the same `observations` table as the automatic ones. It is forced to type `discovery` with subtitle "Manual memory", no concepts and no files, under one shared "manual" session per project and source tool (`save-memory.ts`, `persistMemory`; `SessionStore.ts:5821`). The entry does not record which AI agent or which session wrote it, unless the writer puts that in `metadata`.

## How it retrieves

**At the start of a session** (startup, clear and compaction; not on resume, `hooks.json:20-60`), with no model call:
- Up to **50 newest notes** for this project, **one title line each**, for example `42310 4:40p 🔵 Looked into how invoices are numbered` (`docs/public/file-read-gate.mdx:133`). No note is shown in full by default (`SettingsDefaultsManager.ts:642`, `:769`).
- Up to 10 recent summaries as headings, the latest one with detail, plus open to-do items (`:771`, `:779`).
- The whole block is cut to **10,000 characters**. The latest summary's detail is dropped before older notes are (`src/services/context/ContextBudget.ts:9`, `reduceConfig`).
- Selection is by date, not relevance. Only the same project and the same source tool are included. Notes from helper AI agents are left out (`SettingsDefaultsManager.ts:774`), and so are notes made on another unmerged git branch (from 17.7.0, `:775`).

**During a session**, the AI agent searches in three steps: a list of matches, then what happened around a match, then full details (`mcp-server.ts:797`, `:841`, `:872`). Search combines keyword and meaning matches (`src/services/worker/search/SearchOrchestrator.ts:344`). It can go down to the original tool output or the words of the turn (`mcp-server.ts:904`, `:929`). Adding related notes to each prompt is implemented but off (`SettingsDefaultsManager.ts:817`).

## How it updates, consolidates and forgets

- **Contradiction: nothing happens.** I found no code that compares a new note with an old one, marks one as replaced, or merges facts. "We use X" and a later "we dropped X" both stay; only the date tells them apart. What I conclude: the reader must settle it, and may see only titles.
- **Repeats:** an exact repeat within one session is not stored twice; the date it was seen again is added to the first note (`SessionStore.ts`, `storeObservations`, from `:5019`). Merging same-titled notes across sessions exists but is off (`SettingsDefaultsManager.ts:1000`). Deliberate notes are exempt from merging by title.
- **Strengthening and fading:** a ranking that favours notes seen again, using a published model of human memory decay, is implemented and tested (`src/services/reinforcement/rank.ts`, `tests/context/reinforcement-selection.test.ts`), but **off** by default (`:776`). It only changes what is shown; nothing is deleted.
- **Expiry:** none by default. Notes and raw tool records are kept indefinitely (`:1009`). Some searches look at the last 90 days only (`:853`).
- **Deletion:** a person can delete a note, summary, prompt or session through the worker (`src/services/worker/http/routes/DataRoutes.ts:285-293`). I found no tool for the AI agent to edit or delete a note.
- **Consolidation:** no background pass rewrites old notes into better ones. A later question can be re-asked against the archive with a local model, saving only on request (17.18.0).

## What it costs

**Does a model call compress each observation? Yes.** With default settings, each captured tool call is one turn of a running background conversation; the batch size is 1 (`src/services/worker/ClaudeProvider.ts:1827-1844`; `CLAUDE_MEM_CLAUDE_OBSERVATION_BATCH_SIZE`).

**Which model?** `haiku`, meaning the newest Haiku, reached through the logged-in Claude account (`SettingsDefaultsManager.ts:641`, `:679`, `:701`). Summaries use the same model unless changed (`:828`).

| Event | Model calls (default) |
|---|---|
| Each captured tool call | 1, plus 1 if a field is too large and is shortened first |
| Each finished turn | 1 summary, plus 1 for conversation notes (`src/services/worker/http/shared.ts:618`) |
| `save_memory` | 0 |
| Session start, search | 0 |
| "My Work" page refresh, on by default (`:901`) | Extra calls, some on the larger Sonnet model (`src/services/work-view/refresh-task.ts:68`) |

Published figure, from the project: one background turn measured about 26,000 tokens at the current setting, down from about 100,000 (`docs/public/configuration.mdx:456`). I conclude that a session with 100 tool calls means about 100 background turns and, on that figure, some 2.6 million mostly repeated input tokens. How many of them are cheap cached tokens is not stated. On a subscription this uses the same allowance as the work itself; the background model pauses at 95% of the five-hour allowance and 93% of the weekly one (`CLAUDE_MEM_QUOTA_THRESHOLD_*`).

## Evidence that it works

- **Search quality: demonstrated, by the project itself.** On the public LOCOMO questions, its search found the right item in the top 10 for 57.8% of queries (ranking score 0.429, against 0.399 for its older method) (`scripts/eval/README.md:362`). This loads dialogue turns directly as notes. It tests **search only**, not whether the background model writes good notes or whether an AI agent works better with them.
- **Task benefit: not demonstrated.** I found no measurement in the repository showing that sessions with Claude-Mem do better work than sessions without.
- `docs/public/smart-explore-benchmark.mdx` reports large token savings, but for a code-reading tool in the package, not for memory.
- One search for independent tests turned up a HackerNoon article titled "Claude-mem tested: perfect recall, but at a cost of 5,200 tokens per request" (https://hackernoon.com/claude-mem-tested-perfect-recall-but-at-a-cost-of-5200-tokens-per-request). The site is blocked here, so its method and result are not confirmed by a page I opened. I found no formal independent benchmark.

**Where the documents and the code differ:**
- `README.md:297` says the summary is written "when the session ends". The code requests one at every Stop, which is the end of each turn (`src/cli/handlers/summarize.ts`; `hooks.json:133`).
- `package.json:13` lists "knowledge-graph" as a keyword. There is no such graph in the code.
- `README.md:250` says explicit saves on the local worker "keep the text as sent". That holds for `<private>` tags, but `save_memory` does blank out text that looks like a secret, and this is on by default (`save-memory.ts`; `SettingsDefaultsManager.ts:808`).

## Limits and failure modes

- The note-writer sees tool input and output, the prompt and the final reply. It is given no channel for the AI agent's private reasoning. *Why* something was done is captured only if it was said.
- Notes are a small model's reading of events. A wrong note is stored like a right one, with no confidence value.
- Old, wrong and current notes sit side by side.
- Fifty titles by date: a busy day pushes an important older note out of the opening list.
- Each oversized tool result is cut to its beginning and end, 16,000 characters at most.
- If the login lapses, the allowance runs out or the worker is down, notes stop. The next session start shows a warning.
- It changes behaviour, not only memory: it can refuse a file read.
- Raw tool output and conversation text pile up on disk, with no size or age limit by default.
- It updates itself by default (`:1017`), so a pinned version does not stay pinned.

**Sharing between AI agents:**

| Arrangement | Shared? |
|---|---|
| Several AI agents on one machine | Yes, one database. The opening list is still limited to the same project and source tool |
| Different machines, default | **No.** Each has its own file |
| Cloud Sync (paid) | Yes, for one account. It uploads notes and full prompt text to cmem.ai (`docs/public/cloud-sync.mdx`) |
| TeamBrain (paid plan) | Yes, between people, for chosen folders |
| One shared worker for many machines | Implemented (`CLAUDE_MEM_WORKER_URL`, `docs/remote-worker-capture.md`). Its access token protects only one route; the document says not to expose the worker to the internet |
| Self-hosted server with Postgres | Implemented, labelled beta. Its deliberate-write tool is `observation_add` (`mcp-server.ts:1116`) |

## In our environment

Sources: `/home/user/org-brain/cloud-env/updates/0001-claude-mem.sh`, `/home/user/org-brain/cloud-env/updates/README.md`, `/home/user/org-brain/cloud-env/apply-updates.sh`, the stored settings of the "org-brain" cloud environment, and a read-only look at this machine on 22 Dec 2026.

**What our script switches on**
- Version 17.6.0, for Claude Code only, with the local worker.
- The background note-taker, on the logged-in Claude account. The script names no model, so the `haiku` default applies.

**What it switches off or never connects**
- Usage reporting: off. Cloud Sync: not connected. Claude-Mem account: none. TeamBrain: not joined.
- At machine set-up the worker is not started; the hooks start it at the first session.

**What stays on because the script does not mention it**
- The conversation notes (new and on by default in 17.6.0, `docs/CHANGELOG.md`), so there is one more model call per turn.
- The file-read refusal and the "My Work" refresh.
- **Self-updating.** The worker first checks five minutes after start and moves to the release the project promotes, now 17.18.1 (`src/services/auto-update/auto-update-check.ts:93`, `releases/promoted-release.json`), once the machine is quiet or after a day of busy time. That contradicts the version pin. Hypothesis: after such an update and the clean-up of old versions, our `check`, which looks for the exact 17.6.0 folder, would report Claude-Mem as missing.
- Claude Code's own memory. The installer leaves it on in unattended installs (`src/npx-cli/commands/install.ts`, `resolveClaudeAutoMemoryChoice`), so two memory systems run side by side.

**Where the data lives:** `~/.claude-mem` on the cloud machine's own disk.

**Does anything survive between sessions?**

| Case | Survives? |
|---|---|
| The same session is paused and resumed, and its disk is kept | Yes, probably. This machine had been up 1 hour 15 minutes but holds files from 15 and 16 December, so its disk outlived restarts |
| A new session on a new machine | **No.** Our own README says: "A replaced cloud machine starts with none" |
| One AI agent's notes reaching another on a different machine | **No** |

There is no copy-out step in our script, and Cloud Sync is not connected. So in our cloud setup the promise "the next session starts where the last one left off" does not hold for new sessions. The cost is paid (a model call per tool call) while the main benefit is lost. What remains is recall within one long or resumed session, for example after its context is compacted. On a personal computer, where the disk stays, it works as designed.

**It is not on this machine at all.** There is no `~/.claude-mem`, no `claude-mem` command, no plugin folder, no enabled plugin in `~/.claude/settings.json`, and no `~/.claude/env-updates`, the folder `apply-updates.sh` creates every time it runs. The environment's stored set-up script does include the update step. So that step has never completed even its first action here. The likely reason is that this machine was built before the step took effect (its Claude folder dates from 15 December, the day the step was requested), and set-up scripts run only when a machine is built. I did not confirm that, and I did not query the shared database that records which AI agents have it. Whether the owner's other sessions or own computer have it is unknown from here.

## Against a journal

**Could it hold a journal entry unchanged?** The text, yes: `save_memory` stores it whole, with no model rewriting it. Exceptions: text that looks like a secret is blanked, and leading and trailing spaces are trimmed.

**What would be lost or distorted:**
- **Kind.** A reflection, a mistake and an undeveloped idea all become type `discovery`. A journal would have to put its own type in `metadata`, which the search tools do not offer as a filter.
- **Author.** No AI agent or session is recorded by default.
- **Weight.** Nothing says "I judged this important". The entry competes by date with dozens of automatic notes.
- **Visibility.** At the next start it is one line: its title, or its first 60 characters.
- **Growth.** There is no edit, no reply to an earlier entry, and no link between entries.
- **Permanence.** In our cloud setup it disappears with the machine.

**Does it have a deliberate-write path?** Yes, as a tool, not as a command.

**What I conclude:** Claude-Mem and the journal are different in kind and can coexist. Claude-Mem answers "what happened?", written by an onlooker. The journal answers "what did I think was worth keeping?", written by the one doing the work. The journal should not live in Claude-Mem's file; it belongs in our own database, which outlives the machine and is shared. Worth reusing as ideas:
- the three-step search (list, surroundings, details);
- a short list of titles at session start;
- a stable number for each entry, so it can be cited;
- a fingerprint, so that a repeated save is not stored twice;
- the rule that saving a note must not itself create another note.

Hypothesis: a journal entry could cite a Claude-Mem note as its evidence, but only while both survive, which today they do not in our cloud.

## What I am least sure of

- **17.6.0 against 17.18.1.** The code I read is newer than the version we pin. Default values in 17.6.0 may differ from those cited.
- **Real cost.** The 26,000-token figure is the project's own, and I measured nothing.
- **Why this machine lacks it,** and how many of our machines have it.
- **Whether a resumed session always keeps its disk.** I saw one machine where it did. I did not check the provider's guarantee.
- **"Nothing handles contradictions"** rests on searching the source for such code and reading the storage path. The hosted cmem.ai service may do more; I could not see it.
- **Quality of the automatic notes.** I found no measurement and did not judge any real ones, because there is no database here to look at.
