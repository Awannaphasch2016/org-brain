# W5-blackboard: the blackboard, the bus and the four kinds of statement

Reader notes, 21 Dec 2026. Read-only: no repository code was run, no database was queried, nothing was changed outside this file.

Sources:

- `/home/user/awannaphasch2016/blackboard-mcp` (every file under `src/`, `package.json`, `bin/cli.js`, `tsconfig.json`, `.gitignore`; there is no README)
- `/home/user/awannaphasch2016/ss-automation` (`scripts/blackboard.py`, `scripts/example_parallel_with_blackboard.py`, the hook, `.mcp.json`, and the documents that mention it)
- `/home/user/org-brain` (`docs/agent-bus/README.md` in full, `docs/agent-bus/schema.sql` tables and the claim, finish, park, deliver and request sections, `experiments/schema.sql` in full, `lib/commands/findings.mjs` and `lib/commands/decisions.mjs` in full, and a few lines of `lib/platform-schema.mjs`, `lib/web-goals.mjs`, `experiments/PROTOCOL.md` and six decision headers)

Line numbers are those of each file as it stands in the checkout. Section 8 lists what was not read.

The four categories, abbreviated throughout:

| Short | Category | Meaning |
|---|---|---|
| SI | Shared information | Anything an actor posted |
| VK | Verified knowledge | Established by evidence |
| AS | Authoritative organisational state | What the organisation has decided or recorded as so |
| CM | Coordination message | Requests, claims, hand-offs |

## 1. blackboard-mcp exactly

One commit: `2026-01-29 4fc4d6b feat: Initial release - Blackboard MCP server v1.0.0`. Remote: `github.com/awannaphasch2016/blackboard-mcp`. About 480 lines of TypeScript. `package.json:4` describes it as "MCP server for Blackboard episodic memory - concurrent fact sharing and work claiming".

### Tools

Eight tools, declared in `src/index.ts:19-117` and dispatched at `:130-169`. Every result is one text block; the read tools put JSON in it.

| Tool | Inputs (required in bold) | Output | Code |
|---|---|---|---|
| `contribute_fact` | **session_id**, **fact**, **source**, evidence, confidence | Text: `Fact contributed to session "<id>" by <source>`. No id or timestamp is returned | `facts.ts:21-52` |
| `read_facts` | **session_id** | `{session_id, facts[], count}` | `facts.ts:54-66` |
| `read_facts_since` | **session_id**, **since** (ISO timestamp) | `{session_id, since, facts[], count}` | `facts.ts:68-89` |
| `try_claim` | **session_id**, **agent_id**, **work_item** | `{claimed: true or false, work_item, agent_id}` | `claims.ts:19-50` |
| `is_claimed` | **session_id**, **work_item** | `{is_claimed, work_item, claimed_by}` | `claims.ts:52-73` |
| `list_claims` | **session_id** | `{session_id, claims[], count}` | `claims.ts:75-87` |
| `session_summary` | **session_id** | `{session_id, facts_count, claims_count, agents[]}` | `sessions.ts:17-46` |
| `list_sessions` | none | `{sessions[], count}` | `sessions.ts:48-67` |

There is no tool to update, retract, verify or delete a fact, and none to release, renew, complete or transfer a claim.

### A fact

`src/tools/facts.ts:5-11`:

```ts
interface Fact {
  fact: string;
  source: string;
  evidence: string | null;
  confidence: number;
  timestamp: string;
}
```

- **Who posted** is `source`, described as "Agent ID that discovered this fact" (`index.ts:30`). The caller types it. Nothing checks it.
- **When** is `timestamp`, set by the server with `new Date().toISOString()` (`facts.ts:39`).
- **Type**: none. A fact is one free string. There is no kind, no subject, no link to another fact, and no id.
- **Evidence** is optional free text: "Optional evidence reference (file, URL)" (`index.ts:31`). It is stored as `null` when absent (`facts.ts:37`).
- **Confidence** is the poster's own number, and it defaults to certainty: "Confidence 0.0-1.0 (default 1.0)" (`index.ts:32`), applied by `(args.confidence as number) ?? 1.0` (`index.ts:138`). It is not range-checked.

So a "fact" is an unverified assertion by a self-named poster, who also rates it.

### A claim on work

`src/tools/claims.ts:5-9`: `agent_id`, `work_item`, `claimed_at`. Nothing else.

Atomicity comes from one file lock on the session directory. `tryClaim` runs read, test and append inside `withLock` (`claims.ts:28-40`). The test is `claims.some((c) => c.work_item === workItem)` (`claims.ts:30`).

The lock is `proper-lockfile` on the directory (`utils/lock.ts:16-19`), with `retries: 5, minTimeout: 100, maxTimeout: 1000` and `stale: 10000`. Three consequences:

- Under contention longer than about five retries, the call fails with an error. It does not wait.
- A lock held for more than 10 seconds is treated as stale and can be taken.
- Atomicity holds only between processes that share one filesystem.

What a claim lacks:

- **Expiry**: none. A claim by an agent that then died blocks that work item for the life of the session directory.
- **Release**: none.
- **Completion**: none. Nothing says the claimed work was done.
- **Owner check**: none. `agent_id` is typed by the caller.
- **Stable key**: `work_item` is a free string matched exactly. "evaluate Redis" and "Evaluate Redis" are two items, and both claims succeed.

### A session summary

It is a count, not a summary. `sessions.ts:35-40` returns `facts_count`, `claims_count` and the sorted set of names found in `fact.source` and `claim.agent_id`. A session has no record of its own: it is a directory, made on the first write (`utils/lock.ts:13`), with no goal, owner, status or end.

### Incremental retrieval

`read_facts_since` filters with `allFacts.filter((f) => f.timestamp > since)` (`facts.ts:75`). This is a comparison of strings.

- There is no cursor. The server never hands back a position. A reader must keep the last timestamp it saw, or use its own clock.
- The comparison is correct only when `since` has the exact form `toISOString()` writes (UTC, milliseconds, `Z`). A timestamp with an offset such as `+07:00` compares wrongly.
- The comparison is strict and the resolution is one millisecond, so two facts in the same millisecond as the cursor can be skipped.
- The whole file is read and parsed on every call.
- A reader gets its own facts back.

### Storage and restart

State is YAML files at `<PROJECT_ROOT>/.claude/state/blackboard/<session_id>/facts.yaml` and `claims.yaml` (`facts.ts:13-19`, `claims.ts:11-17`). `PROJECT_ROOT` is `process.env.BLACKBOARD_PROJECT_ROOT || process.cwd()` (`index.ts:12`).

- It survives a restart of the server, because it is on disk.
- It does not survive a new machine or a fresh clone. ss-automation ignores the directory in git (`.gitignore:82`).
- Two agents on two machines share nothing. This matters for Org Brain, whose platform agents run in separate cloud machines.
- Writes are not atomic: `fs.writeFileSync` straight onto the file (`utils/file-ops.ts:20`), and reads take no lock (`facts.ts:56`), so a reader can meet a half-written file.
- `session_id` goes into `path.join` unchecked (`facts.ts:14`), so a session id containing `..` writes outside the blackboard directory.

### Tests

None. There is no test directory, and `package.json:14-18` has only `build`, `start` and `dev`.

### The command-line wrapper describes things the server does not do

- `bin/cli.js:33-34` documents an environment variable `BLACKBOARD_STATE_DIR`. The server reads `BLACKBOARD_PROJECT_ROOT`.
- `bin/cli.js:8` and `:29` offer `--info`. The argument handling (`:91-97`) knows only `--help` and `--version`.
- `bin/cli.js:56` points to `https://github.com/anthropics/blackboard-mcp`, which is not the repository's remote.

## 2. The ss-automation blackboard

`scripts/blackboard.py`, 198 lines. `git log --follow` shows one commit for it (`2026-01-29 d4fb0c3`, a clean-up commit). The repository's last commit is 2026-02-12.

### The same model, in Python

The MCP server is a port of this script. The data is identical.

| Thing | Python | Note |
|---|---|---|
| Fact | `contribute(fact, source, evidence=None, confidence=1.0)`, `:74-91` | Same five fields. Timestamp is `datetime.now(timezone.utc).isoformat()` (`:89`), which ends `+00:00` with microseconds, not `Z` with milliseconds |
| Read | `read_facts()`, `:93-95` | "No lock needed for reads" |
| Incremental read | `read_facts_since(since_iso)`, `:97-99` | The same string comparison |
| Claim | `try_claim(agent_id, work_item)`, `:103-120` | Called "the core coordination primitive" (`:107`). No expiry, no release |
| Summary | `summary()`, `:133-147` | Counts and agent names |
| Storage | `.claude/state/blackboard/{run_id}/` (`:49`, `:65`) | `FileLock` on `.lock` (`:70`). A relative path, so it depends on the working directory |

Because the two write timestamps in different forms, a session written by both would break `read_facts_since`.

### What the script gets right that the server dropped

The script's header says what the blackboard is not. `blackboard.py:10-14`:

> Does NOT duplicate:
>   - Goals/invariants  → .claude/specs/{slug}/invariants.md
>   - Completion status  → .claude/state/convergence/{slug}.yaml
>   - Run state          → .claude/state/runs/{run_id}.json
>   - Conclusions        → .claude/consolidate/{date}-{slug}.md

And `:25-26`: "/run reads facts for gradient evaluation → conclusions promoted to .claude/consolidate/". The example repeats it: "Conclusions go to .claude/consolidate/, NOT blackboard" (`example_parallel_with_blackboard.py:77`).

So the owner's first design already had a promotion act: a supervisor reads the posted facts and writes the conclusions somewhere else. The blackboard was a working space, never the record. The MCP server kept the mechanics and lost this sentence.

### What the design documents asked for and the code never built

`.claude/consolidate/shared-memory-layer-research.md` (22 Jan 2026) proposed much more:

- A public space and a private space per agent, a `goal.yaml`, and `conclusions.yaml     # Verified results` (`:287`).
- A gate on posting: `requires: confidence >= 0.8` (`:335`). The gate is the poster's own number.
- "Supervisor | Monitors blackboard for convergence" (`:364`).
- A tool whose docstring reads "Add verified fact to blackboard public space" over a body of `# Validation, conflict detection, merge` and `pass` (`:517-518`).
- It named the known weaknesses itself: "Conflict resolution is tricky", "No temporal ordering", "Research prototype (not production-ready)" (`:194-196`).

Later documents gave the blackboard a second job, memory. `.claude/CLAUDE.md:390`: "Episodic (Blackboard, \"what happened\"), Semantic (Graphiti, \"what's true\"), Procedural (Agent Kernel, \"how to think\")". `docs/guides/memory-systems.md:50` lists it as holding "ADRs, journals, run logs" with status "Yes (to build)", and `:394` says "To build". `docs/guides/consciousness-architecture.md:224-226` adds `volition_trace` entries and a `self_model.yaml`. None of this exists in either implementation.

The split in CLAUDE.md is worth keeping in mind: "what happened" in one store and "what's true" in another is an early form of the owner's distinction between shared information and verified knowledge.

### Evidence of real use

The evidence is of installation and testing, not of use on real work.

- **Wired in**: `.mcp.json` registers a `blackboard` server run with `npx` from `/home/anak/dev/blackboard-mcp`.
- **Agents were told to use it**: `scripts/hooks/user-prompt-submit.sh:9` injects on every prompt "FOR MULTI-AGENT WORK:\n- Use blackboard MCP (contribute_fact, try_claim) to coordinate with sub-agents".
- **Tested in a playground**: `.claude/skills/mcp-integration/SKILL.md:29` cites "12 tests across agent-kernel and blackboard MCPs" on 27 and 28 Jan 2026. `:101` records that Claude "spontaneously called `list_sessions` + `read_facts` when CLAUDE.md said \"check blackboard before work\"".
- **One run record**: `.claude/.claude/state/runs/run-1769675037941-mf6ceu.json:30` says "contribute_fact persisted to .claude/state/blackboard/test/facts.yaml".
- **A test harness checks for it**: `.claude/skills/spawn-test/scripts/spawn-and-observe.sh:169` collects tools starting `mcp__blackboard__`.

Against that:

- No `facts.yaml` or `claims.yaml` exists anywhere in the checkout. The directory is ignored by git, so any real session left no trace.
- Every fact in the examples is invented ("Redis achieves 45ms p50", `example_parallel_with_blackboard.py:54`).
- `SKILL.md:159` credits a `blackboard-context-hook.sh` with saving "2 tool calls per turn". That file is not in this repository.
- The playground repository is not on this machine.

I found no record of two real agents dividing real work with `try_claim`.

## 3. The classical blackboard, and what the owner's versions have of it

Stated from the literature as I know it; nothing was fetched for this note.

**The architecture.** It comes from the Hearsay-II speech-understanding system (Erman, Hayes-Roth, Lesser and Reddy, 1980) and was set out as a general pattern by Nii (1986). It has three parts.

1. **Knowledge sources.** Independent specialists, each with a condition (when it can contribute) and an action (what it adds or changes). They never call each other. They communicate only through the blackboard.
2. **The blackboard.** A global, structured store of the partial solution. In Hearsay-II the entries are hypotheses on levels of abstraction (segment, syllable, word, phrase), each with a credibility rating and links to the hypotheses that support it.
3. **Control.** A monitor notices each change to the blackboard, finds the knowledge sources whose conditions it now satisfies, and puts their pending activations on an agenda. A scheduler rates them and picks which one acts next. This is what makes the reasoning opportunistic: the next step is chosen by what the current partial solution makes most useful. Barbara Hayes-Roth's later work (BB1, 1985) treats control as a problem of its own, solved on a second blackboard.

Two points bear on the owner's question. The entries of the original blackboard were called hypotheses, not facts, and each carried its support. And the control component is a third of the design, not an extra.

**What the owner's implementations have.**

| Part | blackboard-mcp and blackboard.py | Org Brain agent bus |
|---|---|---|
| Knowledge sources | Partly. General-purpose agents, with no declared condition for when each should contribute | Partly. Agents with a role and subscriptions, which act as declared conditions |
| Blackboard | A weak one. One flat list of strings: no levels, no links between entries, no support structure, no revision | None. Each subscriber gets its own copy of an event ("Each subscription gets its own copy of every matching event (fan-out)", `README.md:16`). There is no shared partial solution |
| Control | None. Nothing reacts to a new fact. No agenda, no scheduler. `try_claim` is mutual exclusion, which stops two agents doing the same thing but does not choose what should be done next. The supervisor in `/run` does that by hand | Most of one. Subscriptions match events to agents, `deliver` queues the activation (`schema.sql:863-877`), the doorbell wakes the agent. But the order is each agent's own first-in-first-out queue, not a rating of which contribution matters most |

The two halves are complementary. The blackboard has the shared space and no control. The bus has control and no shared space.

**Related ideas, one sentence each.**

- **Tuple space (Linda, Gelernter 1985).** A shared associative memory with three operations, write, read and an atomic take that removes a matching tuple, where coordination comes from the take; it has no control component and no solution structure, and blackboard-mcp is closer to a cut-down tuple space (write, read, and one test-and-set) than to Hearsay-II.
- **Stigmergy (Grassé 1959).** Actors coordinate through the traces they leave in the work itself, each trace prompting the next action, so there is no separate coordination store at all.
- **Shared memory versus message passing.** With shared memory, actors read and write common state, so nothing is addressed and readers must look or be told to look; with message passing, each recipient gets its own addressed copy, so delivery and reply can be tracked but no two actors are sure to see the same thing.
- **Contract net (Smith 1980).** A manager announces a task, contractors bid, and the manager awards it, so assignment is a decision by an accountable party; on a blackboard the first actor to claim simply takes it.

## 4. Classification

"Mixed" means the thing is used as two categories at once.

### blackboard-mcp and the ss blackboard

| Written thing | Category | Why |
|---|---|---|
| Fact | SI | A poster's assertion. The name says fact; the content is a claim |
| `evidence` on a fact | SI | An optional free-text pointer. Nothing opens it |
| `confidence` on a fact | SI | The poster's rating of its own post |
| Claim on work | Mixed CM and AS | Meant as a coordination message ("I am on this"). Because it never expires and cannot be released, it works as a permanent assignment that no one with authority made |
| Session (a directory) | None | A container with no properties |
| Session summary | SI | A count of the above |

**Where does a posted "fact" sit?** It is a claim. It is not an observation, because nothing records how the poster came to know it: an agent that ran a benchmark and an agent that guessed write the same row. It is not an established fact, because nothing checked it.

**Who may promote it, and by what act?** Inside the store, no one. There is no status field, no verifier field and no tool that changes a fact. In the ss design, promotion happened outside: the `/run` supervisor read the facts and wrote conclusions to `.claude/consolidate/`. That act was not recorded as an act, had no named authority, and left no link from the conclusion back to the facts it rested on.

### Org Brain: the agent bus

| Written thing | Category | Why |
|---|---|---|
| Event from GitHub or Slack (`events`, `schema.sql:51-67`) | Mixed AS and SI | That it arrived, from whom and when is the organisation's record: "An immutable fact, one row in `events`" (`README.md:13`). What its text says is only information: "Event text is untrusted input" (`README.md:206`) |
| `agentctl publish --tag …` | SI | A broadcast to whoever subscribed |
| `agentctl publish --tag evidence` for a goal | SI, promotable | Shown as "produced" until the owner judges it (`lib/web-goals.mjs:6-14`) |
| The owner's judgment on that evidence | Mixed VK and AS | It says "verified" or "rejected", but it is established by the owner's authority, not by a check |
| `agentctl send`, GitHub letter | CM | Addressed: "A message's recipient is an address, not a tag" (`README.md:92`) |
| The owner's message from the web | CM carrying authority | "It counts as the owner's own words", yet "It is never a gate decision" (`README.md:321`) |
| Work item, the queued copy (`schema.sql:71-87`) | CM | One recipient's copy |
| Claim with lease (`claim_work`, `schema.sql:1085-1115`) | CM | Temporary, expiring, tied to a live session |
| Progress note | SI | The doer's own checkpoint |
| `done` with a result (`finish_work`, `schema.sql:1117-1135`) | Mixed SI and AS | The doer's own word, stored as the item's final status. Only the claiming session can write it (`:1130`) |
| `park --owner` | CM | A request to the owner |
| `agentctl own` | Mixed CM and SI | A self-declared claim on work nobody queued |
| Request, announcement, acknowledgement (`requests`, `schema.sql:988-1000`) | CM | With a rule and a deadline |
| A request's state (satisfied, expired) | VK about coordination | Computed by the bus from responses, not asserted by anyone |
| Handoff payload and the successor's restatement (`schema.sql:248-258`) | CM | The contents (task, context, decisions, outstanding) are the leaving session's account, so SI inside a CM |
| Workflow step with `verified_by = 'bus'` | VK | "the bus checked the facts itself" (`schema.sql:374`) |
| Workflow step with `verified_by = 'agent'` | SI | "an agent attested it" (same line) |
| Liveness status and `agent.lost` events | VK, narrow | Computed from heartbeats |
| `env_update_status` (`schema.sql:1325-1334`) | SI with an instrument behind it | A runner script's report from the machine |
| Agents, sessions, subscriptions | AS | Who exists, who is live, who is told what |
| Agent profile (a file in git, reviewed by pull request) | AS | Changed only through the owner's review |

The bus already draws the line the owner wants, in one place: "An agent cannot attest a step the bus verifies" (`README.md:140`).

### Org Brain: the experiment ledgers (`experiments/schema.sql`)

| Written thing | Category | Why |
|---|---|---|
| Hypothesis (`:123-144`) | SI of a strict kind | A registered claim, with its prediction and its `refuted_if` written first |
| Evidence (`:62-72`) | Evidence, between SI and VK | "something anyone can open again to check a result" (`:60`) |
| Run (`:225-255`) | Evidence | Append-only, and a score must name its grader: `check (score is null or grader is not null)` (`:254`) |
| Result (`:75-88`) | Evidence | One value, with the evidence it came from |
| Finding (`:92-101`) | SI until linked | "an observation, conclusion, limitation or follow-up, with the evidence behind it" (`:90`) |
| Hypothesis evidence, the stance link (`:160-170`) | A promotion act | supports, contradicts, qualifies or refutes |
| Validity verdict (`:185-206`) | AS | A ruling with `for_principal` and `acted_for_id`; append-only |
| `hypothesis_status` view (`:356-425`) | VK | "Its status is computed (hypothesis_status), never set by hand (CD-070)" (`:121-122`) |

This ledger is the only place in everything I read where verified knowledge is a computed result and not a field someone sets.

### Org Brain: workflow findings and decisions

| Written thing | Category | Why |
|---|---|---|
| Finding proposal by the Closure Agent | SI | "It is not a finding until the owner or a platform agent records it with `ob findings record`" (`lib/platform-schema.mjs:1982-1984`) |
| Workflow finding | AS, unverified | The organisation's record that this happened, written under `platform.record_finding` (`findings.mjs:205`) with an acted-for record. No check confirms it; `caught_in` is text |
| Finding state event (disposition, status) | AS | "a fixed finding names its pull request" (`findings.mjs:24-25`). The pull request is a pointer, not proof that the fix worked |
| Decision (`decision_versions` and the CD file) | AS | Written only through `ob decisions` under `platform.record_decision` (`decisions.mjs:60`), append-only |
| A decision's `status: proposed` | SI inside the AS store | CD-079's origin line: "Recorded as proposed until the owner confirms the record" |
| A decision's `grade` (tested, coded, …) | VK attached to AS | It says whether a mechanism and a test make the rule hold |
| Acted-for record | AS | Who acted for whom |

### What the table shows

Org Brain already has promotion acts. They are separate, each built for one case:

| From | To | The act | Who |
|---|---|---|---|
| Finding proposal | Workflow finding | `ob findings record` naming the proposal's id | The owner or a platform agent with the permission |
| Produced evidence | Verified or rejected evidence | A judgment on the Goals page | The owner |
| Finding | Evidence for a hypothesis | A stance link | Whoever records it with an account key |
| Linked findings | Hypothesis status | Computation | No one |
| Agent-attested step | Bus-verified step | Writing the check into the database function | Whoever changes the bus |
| Proposed decision | Approved decision | The owner confirming | The owner (the mechanism was not read) |

Each of these adds a row in the destination and leaves the source as it was. That is the pattern to generalise.

## 5. Blackboard against an event bus with per-agent queues

**What a blackboard gives that the bus does not.**

- **Shared reading of one partial solution.** Every actor, and the owner, reads the same entries in the same order. On the bus, what one platform agent sent another sits in one queue and no third party sees it.
- **Opportunistic contribution.** An actor that was not asked can add what it knows.
- **No addressing.** The poster need not know who needs the information, or whether they are alive.

**What the bus gives that a blackboard does not.**

- **Addressed delivery.** A named recipient, or a role.
- **Accountability.** A request has a rule, a deadline and a report naming "who did not respond and whether each of them is available, silent, lost or without a session" (`README.md:291`).
- **Wake-up.** "An agent is woken for work, not for news" (`README.md:302`). A blackboard wakes no one; every reader must look.
- **Claims that end.** A 15-minute lease renewed by heartbeat, returned to the queue when the session is lost (`README.md:19`, `:218`).
- **Fencing.** A replaced session cannot act (`README.md:20`).

**The owner's four reported problems.**

| Problem | What caused it | Would a blackboard have helped or hurt? |
|---|---|---|
| Platform agents coordinated through GitHub comments, not the bus | The issue thread is the only place where everyone, the owner included, reads the same thing next to the work. It was acting as the blackboard. CD-079's origin quotes "Tasks went through the bus, not GitHub letters" | Helped. The agents were supplying the missing shared space themselves. CD-079 already answers it the right way: the letter is posted on the issue for shared reading and queued for wake-up, in one command (`README.md:77-82`) |
| Work queued to offline agents | A queue belongs to one named agent, and "Nothing starts a session by itself: work for an agent with no live session waits in its queue" (`README.md:205`) | Helped a little, hurt more. Unaddressed work is not stuck behind one name. But a blackboard cannot wake anyone, so work could sit unseen by all. The bus's own `request --role … --rule any` with a deadline does this better |
| Duplicate deliveries | Fan-out copies: several subscriptions matching one event, and a letter arriving both as a message and through the ingest | Helped in structure, at a cost. One entry read by many has no copies to duplicate. But then each reader must track what it has already handled, which is the weak cursor of section 1. The bus has since fixed both cases (`README.md:273`, `:82`) |
| A platform agent closing its own work | `done` is the claimer's own word and is final (`schema.sql:1130`). Findings can be marked closed by anyone holding `platform.record_finding` | Hurt. blackboard-mcp has no idea of done at all, and everything in it is self-asserted, with confidence defaulting to 1.0. The cure is a rule that the closer is not the doer, or that closure is computed from a check |

A fifth case is worth stating. The bus's at-least-once redelivery after a session dies (`README.md:22`) would look "fixed" under a permanent claim, because the item would never come back. The work would be lost with the dead agent.

## 6. Design judgement

**Keep four stores. Do not build one shared structure.**

The four categories differ in the things a store has to enforce:

| | Who may write | What makes a row valid | How it changes | How long it matters |
|---|---|---|---|---|
| SI | Any actor on the work | A named poster and a stated basis | Never; add another | The unit of work |
| VK | An instrument or a check | The evidence can be opened again | Recomputed when scope or validity changes | While the scope holds |
| AS | A person with the power, or someone acting for them on record | The acted-for record | Superseded by a new version | Until superseded |
| CM | Any actor, to an address | A live sender and a recipient | Claimed, finished, expired | Until settled |

One structure would have to hold all four rule sets in a type field. A type field is the first thing an agent under pressure gets wrong, and then a post is read as a decision. blackboard-mcp shows the end state: its single "fact" row is read as information, as knowledge and as memory, depending on which document describes it.

Org Brain has three of the four stores, and they are the hard three:

- VK: the experiment ledgers, with computed status.
- AS: decisions, findings, acted-for records, gate decisions.
- CM: the bus.

The store that is missing is the easy one: shared information scoped to one unit of work. Its absence is why platform agents wrote on GitHub.

**Promotion acts between the stores.** The owner's three steps fit what exists:

1. A posted statement becomes **evidence** when an instrument produced it: it names the command, query or link that anyone can open again. The experiments ledger already defines evidence this way.
2. It becomes **verified** when a check confirmed it, and the check is not the poster. The bus's `verified_by` and the ledger's computed status are the models.
3. It becomes **authoritative** when someone with the power declared it, through `ob` with an acted-for record.

Each promotion writes a new row in the destination that cites the source by id, as `workflow_finding_projects.proposal_id` cites a proposal. The source is never edited. Then every authoritative or verified row can be traced back to what was first posted, and a post that was never promoted stays visibly a post.

**The smallest addition.** Notes on a subject, on the bus, with no new store.

- **Write.** A note is an event: source `agent`, kind `note`, tagged with its subject (for example `work:<owner>/<repo>#<n>`). The `events` table already has what a note needs: an immutable row, the fenced sender as `actor`, `body`, `url`, `payload` and a serial `id` (`schema.sql:51-67`, `:860`). `agentctl publish --tag` already writes such events.
- **Basis is required.** Each note states how the poster knows: observed (with the command or link), inferred, or reported by someone named. It goes in `payload`. There is no confidence number.
- **Read.** One command reads all notes for a subject from `events`, after a given event id. This is shared reading, not per-agent copies, and the serial id is a true cursor. The Goals page already reads events by tag this way (`lib/web-goals.mjs:23-27`).
- **No wake-up.** Subscribers to the subject get notes as updates, and "Updates do not wake anyone" (`README.md:306`). A note that needs an answer is a request, sent as one.
- **No claims.** The bus's leased claims and `--rule any` requests already do this properly.
- **Not a source of truth.** Nothing reads a note as a finding, a decision or evidence. Those stores cite note ids when something is promoted. A hook or lint can refuse a decision or finding whose only support is a note.

This is one subject-tag convention, one read command and one required payload field. I did not read `scripts/agentctl.mjs`, so a read of this kind may partly exist already; that should be checked before anything is built.

Mirroring a subject's notes onto its GitHub issue, as CD-079 does for letters, would keep the owner's view in one place. That is a second step, not part of the smallest one.

## 7. What should not be carried forward

- **The word "fact" for an unverified post.** Classical blackboards called their entries hypotheses. "Note" or "claim" is honest.
- **A poster rating its own post**, and above all a default of 1.0 (`index.ts:138`). The planned gate `requires: confidence >= 0.8` was a self-rated gate.
- **Posts without provenance.** `evidence` is optional and free text. `source` is typed by the caller.
- **Identity by typed string.** `agent_id` and `source` are whatever the caller says. The bus's fenced sessions replace this.
- **Claims that never expire**, cannot be released, record no completion, and are keyed by a free string.
- **A timestamp string as the cursor**, with a strict comparison. Use a serial id.
- **A local, git-ignored directory as shared state.** It is shared only between processes on one disk.
- **Unlocked reads over non-atomic writes**, and an unchecked session id in a file path.
- **One store with three jobs.** The same YAML was described as coordination space, episodic memory and decision journal. That is how the four categories blur.
- **Documents and help text that describe unbuilt features** as present (`--info`, `BLACKBOARD_STATE_DIR`, "Add verified fact").
- **No tests.**

Worth keeping:

- The header of `blackboard.py:10-14` (the blackboard duplicates nothing and conclusions are promoted elsewhere).
- Scoping to one run.
- Reading only what is new.
- "What happened" kept apart from "what's true".

## 8. What I did not read

- **Org Brain:** `scripts/agentctl.mjs` and its tests; `scripts/agent-bus.live-test.mjs`; `lib/decisions.mjs`; `lib/commands/hypotheses.mjs` and `experiments.mjs`; `experiments/README.md`; most of `experiments/PROTOCOL.md` (the first 40 lines only); `GLOSSARY.md`; `lib/web-platform-agents.mjs`; the ingest workflow; `knowledge/lessons/`. Of `docs/agent-bus/schema.sql` I read the tables and the claim, heartbeat, finish, park, own-work, deliver and request-table sections, and not the bodies of `sweep`, `settle`, `request_as`, `report_request`, the handoff functions, or the final `ingest_event` (from `:1352`). Of `lib/platform-schema.mjs` I read about 60 lines. Of the decisions I read the front matter of CD-055, 061, 063, 070, 073 and 079 only.
- **How a decision moves from proposed to approved** was not traced. Which permissions platform agents actually hold (`platform.record_finding`, `platform.record_decision`) was not checked, so "a platform agent can close a finding it fixed" is read from the code's shape, not confirmed.
- **The four coordination problems** are taken as the owner reports them. I found supporting text for three in the bus README and CD-079. I found no written record of the platform agent that closed its own work.
- **ss-automation:** `docs/guides/consciousness-architecture.md`, `memory-systems.md` and `graphiti-mcp-setup.md` beyond the lines quoted; about 60% of the research document; `.claude/commands/run.md` beyond two short ranges; the agent-kernel code. `claude-code-playground` and `blackboard-context-hook.sh` are not on this machine.
- **blackboard-mcp:** `package-lock.json`, any built output, and the GitHub remote (issues, later commits not in this clone).
- **Literature:** Hearsay-II, Nii, BB1, Linda, stigmergy and contract net are stated from my own knowledge, with no source opened. The "LbMAS" paper the owner's document cites (`shared-memory-layer-research.md:198`) was not read, and its citation was not checked.
- **No database was queried and no code was run**, so every statement about behaviour is from reading source. I did not register on the agent bus as Org Brain's working rules ask of a session, because that writes to its database.
- **Other sections** of the reader-prompts file, and the other notes in this folder, were not read.
