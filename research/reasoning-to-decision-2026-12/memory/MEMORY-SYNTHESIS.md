# What "memory" is made of, and where a journal fits

Written by Zoe on 23 Dec 2026 from five readers' reports. **Status: Hugo has checked sections 5, 6 and 8 and the inventory's section on a journal table against the code, his own machine and the agent bus; his corrections are applied and marked. Ivy has traced twelve statements in sections 2 to 4 to the readers' reports and said where the synthesis goes beyond its evidence; her corrections are applied and listed under "Ivy's check" below. She could not check the reports against the primary sources. Two numbers she doubted I then confirmed in the papers' own text.** Research and planning only. Nothing here is a decision. The only thing built is the journal kept as a file, described in section 7.

## How to read this

- **What the readers did.** Three read Claude-Mem, Mem0 and Zep's engine Graphiti from their code and cited file and line. One surveyed the wider field by search. One made an inventory of every place our own three projects keep something for later. None ran any code.
- **What I checked myself.** That Claude-Mem is absent from this machine; that six papers exist under the numbers cited; that the last decision record on `main` is CD-079.
- **Limits.** Two readers could not open the papers and marked what rests on search summaries. I have since saved the full text of six papers locally, and nobody has yet re-read the claims against them. The inventory opened no database, so it knows which tables exist, not how much is in them.
- **What my briefs asked for.** Every reader was asked whether its system could hold a journal entry, so each found an answer to that. Read the "against a journal" findings with that in mind.
- **Ivy's check (23 Dec 2026).** Nine of twelve traced statements held. Corrected:
  - **One row on Mem0 was wrong.** I wrote that it keeps no original words beyond the last ten messages. Those ten are only what its extraction model is shown. By default it keeps no original words; with a switch it stores text word for word.
  - **One comparison lacked its hedge.** Now confirmed in Mem0's own paper: giving the model the whole conversation scored "approximately 73%", against 68.44% for Mem0's graph version.
  - **The journal study's "no better answers" lacked its reason.** Completion was above 95% in every arm, so the study could not have shown better answers.
  - **The four questions of section 2 are partly circular.** Three of them are the headings of the brief I gave every reader, so of course they separate the systems in the reports. They are a second way of sorting, by mechanism, beside the kinds by content. They do not replace the kinds.
  - **"Not found" was stretched into "new" for the journal's two fields.** See section 7.
  - **Reading entries at the start of a session is a design and a risk, not a finding.** See section 8.
  - **I recommended Graphiti's two kinds of time and then did not use them.** See section 7.

## 1. The answer in short

1. **You are right that "memory" covers several different mechanisms.** The textbook kinds (episodic, semantic, procedural, autobiographical) sort by content. In most of today's systems they are one kind of text entry with a different tag, and two surveys disagree about where a lesson from a mistake belongs.
2. **A second way of sorting, by mechanism, sits beside them:** who decides to write; whether the original words are kept; what happens when a new item contradicts an old one; and who reads it again. Two of these four have evidence of mattering (words kept or rewritten; a contradiction kept or overwritten). The other two have none yet.
3. **Claude-Mem, Mem0 and Zep are not three versions of one thing.** They differ on all four questions. They could run side by side, but each would then distil the same conversations again, and we would have three more copies of the truth.
4. **None of them is a foundation for us, and storage is not what is missing.** All three can store a text written on purpose. What they lack for a journal is the fields that say what kind of entry it is, who wrote it and why, and any way of reading entries again. Our own problem is likewise not a missing store. Our projects already keep things in 54 places, 23 of them written on purpose. The problem is that the same thing sits in several places and that little is read again.
5. **The journal you describe is a real gap in our own platform, and I found nothing quite like it in the systems searched.** Nothing in the platform's database can hold an unfinished thought. In the systems one reader searched, none records in the writer's own words why an entry seemed worth keeping; the nearest is a model's score of importance.
6. **The evidence that a journal helps is thin.** One study, cost savings only, shrinking with a newer model. So the journal should be tested like the vocabulary: by use.
7. **In our cloud sessions Claude-Mem is installed on nine of fifteen platform agents' machines, not on mine, and what it records does not reach a new machine.**

## 2. Four questions that tell memory systems apart (my conclusion)

| Question | The answers found |
|---|---|
| **Who decides to write?** | A program, on every event. A background model that picks from the conversation. A rule that fires, such as "after a failure". The working AI agent, on purpose. A person |
| **Are the original words kept?** | Kept as written. Kept beside a rewrite. Replaced by a rewrite |
| **What happens on a contradiction?** | Both stay as equals. The old one is retired with a date and kept. The old one is overwritten |
| **Who reads it again, and how does it reach them?** | Put in front of the model at the start of a session. Searched by the AI agent when it chooses. Cited from the place that uses it. Never |

A fifth matters in practice: **where the data lives**, since that decides whether it survives a session and whether a second AI agent can see it.

**Why a second sorting is useful.** One survey files Reflexion's lessons under semantic memory and another files the same lessons under episodic. If specialists cannot agree where a lesson from a mistake belongs, the scheme will not tell us where a journal entry belongs. The one distinction from psychology that holds for software is the source: an episodic item is tied to a time and an occasion, a semantic item has dropped them.

**What "deliberate" is.** It is not a kind of content. It is an answer to the first question. A journal entry and a fact pulled out by a background model can say the same thing. They differ in who chose to keep it and why.

## 3. The three systems

| | Claude-Mem | Mem0 (open source) | Zep's engine, Graphiti |
|---|---|---|---|
| **In one line** | A note-taker beside the AI agent: a background model writes a dated note from each tool call | A background model pulls short facts out of a conversation, leaning toward a profile of one user | A background model pulls out named things and one-sentence facts between them, each with dates |
| **Who decides to write** | A program, on every tool call and every turn | A background model, on each `add` | A background model, on each episode |
| **Original words kept?** | The raw tool record is kept; what is shown later is the rewrite | Not by default: only extracted facts are stored. With a switch, a text is stored word for word | Yes, as the episode the facts point back to |
| **On a contradiction** | Nothing. Both notes stay; only the date tells them apart | Both stay as equals. The paper's update and delete step is dead code in the current version | The model says which fact is contradicted; plain code then gives the old fact an end date and keeps it |
| **How it is read again** | A list of recent note titles at the start of a session; search on request | Search by similarity | Search by text, similarity and distance in the graph |
| **Model calls per write** | One per tool call, plus two per turn | One | At least two, plus about one per fact |
| **What it needs** | A local file database and a local server | A vector database | A graph database |
| **A write on purpose?** | Yes: one tool stores text whole. No kind, no author, no importance | Yes: a switch stores text word for word. Its tools ask for durable facts, not reflections | Only the general write. Its prompts say never to extract abstract concepts or feelings, so an insight mostly stays out of what is searchable |
| **Evidence** | Its own test of search only. No measurement that sessions with it do better work | Its own benchmarks. In its own paper, giving the model the whole conversation scored highest ("approximately 73%", against 68.44% for Mem0's graph version), though far slower: about 17 seconds against 1.4 for the slowest answers | Its own benchmarks, run on the paid service |

**Are they competing or complementary?** On paper complementary: a record of what happened, a profile of a person, and a dated graph of facts. In practice each is a second model's reading of the same conversations, kept in its own store. Running two of them gives two rewritten accounts that can disagree, and neither is the record of what was decided.

**What is worth borrowing as an idea:**
- **From Graphiti: two kinds of time on a fact, and retiring instead of deleting.** A fact keeps when it was true and when the system learned it, and a contradicted fact gets an end date. This matches something we found tonight: a "known good" document was approved under an earlier rule and fails today's rule, and nothing on the verdict says which rule it was approved under.
- **From Mem0: nothing we lack.** Its open-source form is add-only similarity search over extracted sentences.
- **From Claude-Mem: nothing for the cloud as it stands** (section 6).

## 4. What the wider field shows

- **Short histories need no memory system.** In several tests, giving the model the whole history, or plain search over the raw text, matched or beat the memory systems. The systems win only when the history is too long to fit, and most of that gain comes from finding the right passage, not from rewriting it.
- **Rewriting memories makes them worse.** In one 2026 study a model that kept consolidating its notes into general lessons fell from 100% to 54% on puzzles it had already solved. Simply keeping the original entries stayed competitive.
- **The benchmarks test recall of chat.** They ask "can you recall what was said?" None tests whether an AI agent works better, learns from a mistake, or has a useful idea later. A high score says almost nothing about a journal.
- **Vendors' numbers cannot be compared.** Zep's score on one benchmark is 66.0% in one paper and 41.4% in another.
- **Automatic writing is a security risk.** It can carry one malicious instruction into every later session.

**The closest things to your journal:**
- **A private journal tool for AI agents** (private-journal-mcp). One tool with open sections; entries are dated files that accumulate. No links, no return to old entries. It tells the model "nobody but you will ever see this", which is false and which ours should never say.
- **A lab notebook** (K-Dense). Entries are a hypothesis, method, observation, decision or note. An observation links to a hypothesis as supporting or refuting. A correction is a new entry that supersedes the old; nothing is erased. A separate log, which the AI agent cannot write to, records what was done.
- **Letta's self-edited memory.** The AI agent rewrites its own notes to act better next time. Its aim is generalizing, so an unripe idea would not qualify.

**The one direct study of a journal** (34 programming exercises, two models): it could not show better answers, since completion was already above 95% in every arm; it did show lower cost, most on hard problems with a journal already filled (28% and 40% lower). Rerun a month later, the saving on hard problems was 14% for the older model and 2% for the newer.

**What the note-taking traditions add:**
- A note is worth keeping when it can grow, is about one thing, and is the writer's own thinking.
- It need not prove itself at once. Rough thoughts go to an inbox kept apart from finished notes.
- Notes are linked at the time of writing, because looking for links forces rereading.
- The known failure is collecting in place of thinking: notes never read again.

**Not found in the systems searched:** a recorded reason, in the writer's own words, for why an entry seemed significant (the nearest is a model's score of importance in Generative Agents); and any sound test of whether journaling helps an AI agent. In that one study, entries were written 1,142 times and read 122 times.

## 5. What our own projects already keep

The inventory found **54 places**, of which **23 are written on purpose**. The full table is in `what-we-have.md`.

**Seven of them were made for something an AI agent or a person writes down because they judge it worth keeping, under seven names:** finding, lesson, agent profile, gap, mistake, meditation, journal entry.

**Every such store in the platform's database asks for something settled.** A finding needs a disposition and a status at the moment it is recorded, even when its kind is "open question". A lesson needs a finding. A decision needs you. A hypothesis needs a line saying what would refute it. Nothing in the platform's database holds an unfinished thought.

**Hugo's correction: "nowhere" is too strong for Org Brain as a whole.** The agent bus, a separate database, does hold unsettled free text by a platform agent: the progress entries on a work item, and published events, which ask for no status and are kept. Nobody reads them back.

**Your six examples, against what we have:**

| Your example | Where it would be written today |
|---|---|
| A connection between two concepts | Nowhere in the platform |
| A lesson from a mistake | A finding, then a lesson, if it concerns the workflow. An error of judgment by a platform agent fits none of a finding's kinds |
| An architectural insight | A decision record, once you decide. Before that, nowhere, and the reason dies with the session |
| An observation that challenges an assumption | Only if someone had already written the assumption down as a hypothesis |
| An idea not developed enough to act on | **The clearest hole.** An issue asks to be done; every other store asks for a status |
| An experience that changes how the AI agent works | The agent profile, written when a platform agent is put to rest. Only one exists |

**Where the same thing is kept twice. The worst case is mine.** Your rulings of 22 and 23 December are in the transition plan, a research branch, the saved answers of pages, issue threads and now journal entries. None is a decision record: the last on `main` is CD-079. The decision records are the store that is versioned, given to runs and guarded by a hook, and it is the one that lacks them.

**The earlier journal, in SS Automation.** Five entries in a month, then none.
- *What worked:* one command called in the moment; an entry cited from the code it explains.
- *What did not:* a template shaped like a finished decision, so finished decisions are what it got; categories that were subjects, with no place for a connection or an unripe idea; a Friday review that nothing prompted and that left no trace.
- *Karant made the opposite choice:* one line, one script, a prompt that asks. It got 570 entries in three weeks, and then needed a sweep to find which were closed.

**Writing was never the hard part. Reading again was.**

## 6. Claude-Mem in our cloud sessions

**Corrected after Hugo's check. My first version generalized from my own machine and was wrong.**

- **It is installed on nine of the fifteen platform agents' machines,** by the bus's own status report: ada, bruno, hugo, ivy, lila, mei, sara, uma, zane. On Hugo's machine our own check passes and its tools are in his session.
- **It is not on mine.** No folder, no command, no plugin; I checked. Mine and five others have never reported a status. Why is not known: a setup script without the update step, or a check that never ran.
- **Where it is installed, what it records stays on that machine's disk.** Our own README says so. A new session on a new machine starts with none, and one platform agent's records never reach another.
- **It makes a model call on every tool call.**
- **It does not update itself past the pinned version on Hugo's machine:** its self-update is recorded there as disabled. The reader's hypothesis about that does not hold where that setting is in place.
- **On your own computer, where the disk stays, it works as designed.**

Your decision of 15 Dec put it on every machine. Whether it stays is yours. My view is unchanged in substance: in the cloud it gives recall within one long or resumed session and nothing across sessions or between platform agents, at the price of a model call per tool call.

## 7. The journal, as kept today

- **Where:** the branch `journal/zoe`, file `journal/zoe.jsonl`, one entry per line, never merged.
- **How:** `node journal/add.mjs` with a kind, a title, a body, a reason and what it refers to. It refuses an entry with a missing part or an unknown kind.
- **Kinds:** connection, lesson, mistake, insight, observation, idea, experience. These are acts of noticing, not subjects, which is the fault of the earlier journal's categories.
- **Two fields worth naming:** `why_kept`, the writer's reason for judging it significant, which one reader did not find in the systems searched; and `checked`, which may be "no", so an entry can hold something nobody has verified and say so. `checked` is not new: our own evidence records, Karant's confirmed and plausible marks, and a lab notebook's supporting and refuting links all carry the same idea.
- **One date per entry, on purpose.** I recommended Graphiti's two kinds of time in section 3 and an entry has only the time it was written. For a journal the second time comes from a later entry: a check, a correction or a change of mind is a new dated entry that names the old one. No field is added.
- **Entries are never changed.** A correction is a new entry that names the old one. The research on rewritten memories supports this.
- **22 entries so far.**

**One defect already found and fixed:** the command stamped every entry with my own session.

## 8. A more general arrangement (my proposal)

**One rule above all: each thing has one home. Any other place holds a pointer to it, or a copy that a test keeps equal.** We already do this well once: decision records exist as files and as rows, and a test proves them equal byte for byte.

**Five homes, told apart by who decides to write. The rule above is well supported by the inventory; this table is my proposal and rests on one of the four questions:**

| What it is | Who writes | Where it lives in Org Brain | State |
|---|---|---|---|
| What happened | Programs | Run events, audit events, model calls, gate decisions | Exists. No vendor needed |
| What is settled | A person's decision, or a checked process | Decision records, the glossary, lessons, known verdicts | Exists. Your recent rulings are missing from it. The store of known verdicts exists and may hold none yet: the calibration files carry the author's labels, which do not count until a person confirms them (Hugo) |
| **What someone noticed** | **The working AI agent or a person, on purpose. May be unsettled and unchecked** | **The journal** | **Missing from the database** |
| How to do something | People and platform agents, through pull requests | Skills, harness instructions, workflow definitions | Exists |
| About one platform agent | That agent, at its end | The agent profile | Exists; one so far. The journal would be the material it is written from |

**Three paths between them:**
- **Up:** an entry may become a finding, a lesson, a decision record or a glossary entry. The new record cites the entry. The entry stays as it was.
- **Stay:** an entry may remain an entry for good. A journal that demands promotion becomes the earlier journal again.
- **Back:** a later entry corrects or builds on an earlier one by naming it.

**Reading, designed before writing. These are proposals to be tested (section 9), not findings:**
1. **At the start of a session, the platform agent reads its own recent entries.** Whether that helps is the hypothesis of the first test below. It is also a risk the field names: a text read automatically at every start can carry one bad instruction into every later session. So entries are shown as material written earlier, never as instructions to follow. Half of the path exists (Hugo): a starting session is already told to read its agent profile, and one more line could tell it to run a journal command. The start-up text is built from bus data only, so it can point to the entries but cannot show them.
2. **An entry is cited from the place that uses it.** This is the only kind of reuse that left a trace in the earlier journal.
3. **A regular pass over entries that were never cited.** Promote, link, or leave.

**What this arrangement does without:** a vector database, a graph database, a background model rewriting our records, and any second account of what was decided.

## 9. Small tests before relying on any of it

| What it would settle | What to do | What would count against it |
|---|---|---|
| Does a journal help the next session? | The same tasks by a platform agent that reads its recent entries first, and by one that does not. Use the design of the test of use, including a run of the baseline against itself | No gain, or a gain smaller than the reading costs |
| Does a stated reason help? | The same entries shown with and without `why_kept` to a reader who must decide what to do with each | The reader decides no better with it |
| Is writing or rereading the benefit? | One arm writes entries that are then thrown away | Writing alone gives the whole gain, so the store is unnecessary |

## 10. Decisions that are yours

1. Lift the ruling against database changes in this stage, so the journal's table and `ob journal` command can be built with their first reader? (Asked on 23 Dec.)
2. Claude-Mem in the cloud setup: remove, connect its paid sync, or leave?
3. Record your rulings of 22 and 23 December as decision records, so they have one home?
4. The journal's first scope: platform agents only? A phase agent's entry about a client project belongs to that client and needs the organization on every row.
5. ~~Does each journal entry also get a row in the record of who acted for whom?~~ Not a choice: Hugo found that every `ob` command writes such a record, allowed or refused, in the command layer. A journal written through `ob` gets one.

## 10a. The smallest table and command, as Hugo describes them (not built)

It needs your ruling against database changes in this stage to be lifted.

- **One table, `journal_entries`,** with the ten fields of today's file under the same names. The id comes from the writer, so an import keeps it. The kind is limited to the seven values and declared in our list of value sets. Two columns are added by the platform: when it was recorded, and the record of who acted. It is append-only by the same trigger the findings tables use.
- **No organization column.** It holds platform agents' entries only, as decisions and findings do. A phase agent's entry about a client project is a different table later.
- **No second table.** An entry has no state. A correction is a new entry that names the old one.
- **One command with three forms:** `ob journal add` on one line, with the writer taken from the account key; `ob journal import`, which takes the existing lines with their ids and times and refuses an id already there; `ob journal list`, the reader.
- **The first reader:** one line in the start-up text telling a starting session to run `ob journal list` for itself.

## 11. The files

- `memory/claude-mem.md`, `memory/mem0.md`, `memory/zep-graphiti.md`: the three systems, from their code.
- `memory/field.md`: the kinds of memory, other systems, the note-taking traditions, the benchmarks and their critics.
- `memory/what-we-have.md`: the inventory of 54 places.
- `memory/BRIEF-3.md`: what the readers were asked.
