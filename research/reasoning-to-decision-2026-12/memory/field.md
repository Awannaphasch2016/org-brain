# The field around Claude-Mem, Mem0 and Zep

Research date: 22 December 2026. Three marks are used throughout:

- A link means the page or file was opened and says what is claimed. **[search excerpt]** means only a search result was seen, so the point is "not confirmed by a page I opened".
- **Conclusion:** is my inference from the sources. **Hypothesis:** is a guess nobody has tested, as far as I found.
- For systems, *implemented* means I read the code, *documented* means only the maker's own page or paper says so, and *measured* means a result is cited.

**In short**

- The owner's suspicion is right: "memory" covers several different things. But the usual four names sort *what a note says*. They do not sort *who decided to write it, and why*, and that second question is what sets a journal apart.
- Deliberate writing by the AI agent already exists in several systems. Most of them ask "will this be useful later?", which is narrower than the owner's "worth preserving, even when its use is not yet apparent".
- One study tested a real journal tool with AI coding agents. It reports savings on hard problems, but the study is weak and its headline figure mostly disappeared in a rerun for one of the two models.
- The best-supported warning is about rewriting. When a language model keeps merging its notes into general lessons, the notes can become worse than having none. Keeping the original entries is the safer default.

## The kinds of memory, and how well founded each is

| Kind | What it holds | Where the term comes from | Which systems implement it as a separate mechanism |
|---|---|---|---|
| **Working** | What is in front of the model now: input, goals, partial results | Psychology (Baddeley and Hitch, 1974), then the Soar architecture, then [CoALA](https://arxiv.org/html/2309.02427) | All of them, in the sense that the context window plays this part. MemGPT manages it explicitly: a fixed block the model edits, plus a queue of recent messages ([paper](https://arxiv.org/html/2310.08560)) |
| **Episodic** | What happened, tied to a time and situation | Tulving, 1972, as cited by [this survey](https://arxiv.org/html/2512.13564). CoALA: "experience from earlier decision cycles" | Generative Agents (the memory stream); Letta (message history kept automatically, which the AI agent cannot change); Hindsight. In LangMem it is a data shape, not a mechanism (see below) |
| **Semantic** | Facts, with the occasion of learning them dropped | Tulving, 1972. CoALA: "knowledge about the world and itself" | Cognee's graph; LangMem's collections and profiles; Hindsight's "world" store |
| **Procedural** | How to do something | Soar and ACT-R rules. CoALA: the model's weights plus the AI agent's code | Voyager's code library (as described by CoALA); Letta skills; LangMem's prompt optimizer |
| **Autobiographical** | One's own life and self | Conway and Pleydell-Pearce, 2000, as cited by [CreaMem](https://arxiv.org/html/2609.08550) | Rare. Closest: Hindsight's "experience" store, facts about the AI agent itself in the first person ([paper](https://arxiv.org/html/2512.12818)) |
| **Deliberate externalization** | Whatever the writer judged worth setting down | No settled term (see below) | Not a kind of content but a kind of *write*. See "Deliberate writing" |

### Which distinctions hold up

**Episodic against semantic: well founded as a description, disputed as two separate systems.**

- The useful core for software is the source. Episodic memory is tied to a time and place, while semantic memory "abstracts away the source" ([Always-On Agents survey](https://arxiv.org/html/2606.30306)).
- In psychology the sharp split is contested. One paper is titled "A Critical Evaluation of the Semantic-Episodic Distinction", and a recent article says Tulving himself left open that the two could be expressions of one system **[search excerpt]**.
- Between them sits "personal semantics" (Renoult and others, 2012): facts about one's own life, repeated events and self-knowledge, which cannot be filed simply as either ([described in TraceMem](https://arxiv.org/html/2602.09712)).

**Procedural: well founded in psychology and in the older architectures, loosely borrowed here.**

- In Soar, procedural memory was the rule set that ran the system.
- In LangMem's guide it means the system prompt, which is text the model reads and may ignore. A written instruction is closer to a fact about how to act than to a skill.
- Voyager's stored programs fit the term better, because they are executed.
- CoALA warns that writing to procedural memory is "significantly riskier" than writing to the other two, since it can introduce bugs or subvert the designer's intentions.

**All of them, inside language-model systems: mostly labels.** The Always-On Agents survey puts it plainly. In Soar the boundaries were enforced by construction. In today's systems the types are "textual entries in a store", often "the same kind of object distinguished only by a tag".

**The sources disagree about the same system.** CoALA files Reflexion's lessons under semantic memory. [Another survey](https://arxiv.org/html/2603.07670) files the same lessons under episodic memory. If experts cannot agree where a lesson from a mistake belongs, the scheme will not tell us where a journal entry belongs.

### Is autobiographical memory a separate mechanism?

- Usually it is a mix: episodes plus facts, both about oneself. CoALA has no separate slot for it and puts knowledge about oneself in semantic memory.
- Hindsight does separate it. It keeps four stores: facts about the world, the AI agent's own experiences, its opinions (each with a confidence score) and summaries of entities.
- CreaMem borrows Conway's idea that such memories are organized by periods and settings of a life. It applies this to the *user's* life, not the AI agent's.
- Sophia, a "persistent agent" prototype, saves memories, goals, action logs and nightly self-critiques in a folder it calls Growth-Journal ([paper](https://arxiv.org/html/2512.18202)). The paper calls itself "primarily conceptual".

**Conclusion:** "autobiographical" is best treated as a question of *whose* memory it is. It can be a field on an entry and does not need its own store.

### Is there a term for deliberate knowledge externalization?

There is no single established term for an AI agent choosing to write something down because it seems significant. The neighbours are:

- **Externalization** in Nonaka's model of knowledge in organizations: turning unspoken knowledge into explicit knowledge. The model has been criticized **[search excerpt]**.
- **Externalization** in a [2026 review of AI agents](https://arxiv.org/html/2604.08224): moving mental work out of the model into "persistent, inspectable, and reusable external structures". This covers memory, skills and protocols alike, so it is much broader than a journal.
- **Cognitive offloading** (Risko and Gilbert, 2016): using physical action, such as writing, to reduce mental demand **[search excerpt]**.
- **Epistemic action** (Kirsh and Maglio, 1994): acting to make thinking easier and not to advance the task directly **[search excerpt]**.
- **Reflection**: the common word in AI agent papers. It almost always means a step triggered by a rule, not a choice.

**Conclusion:** "deliberate externalization" is a fair description, but it is the owner's phrase and not a term of art. It should be defined where it is used.

### A sorting that separates systems better

**Conclusion.** Four questions tell these systems apart more reliably than the psychological names:

1. **Who decides to write?** A program on every event; a background model; the working AI agent; a person.
2. **What is the test for writing?** Everything; useful later; a failure occurred; significant to the writer.
3. **What is kept?** The original words, or a rewritten version.
4. **What happens on conflict?** Overwrite, mark as superseded, or keep both.

A journal is: the working AI agent; significance; original words; keep both.

## Other systems

**Letta (formerly MemGPT).**

- *Local copy:* a landing page only. It holds a README, licence and policy files, with no source code. Its `AGENTS.md` says the old server is retired and must not be used for comparisons or benchmarks. I therefore read the current source, [letta-ai/letta-code](https://github.com/letta-ai/letta-code), at commit `75850c0`, dated 22 December 2026.
- *Stores:* memory blocks (editable parts of the system prompt), files and skills outside the prompt, and the full message history.
- *Write trigger:* two paths. The working AI agent edits its own blocks and files (`src/agent/prompts/letta.md`). A background "reflection" AI agent reads transcripts and updates the files (`src/agent/subagents/builtin/reflection-v2.md`).
- *Update and forgetting:* files are edited in place under git, so old versions survive in history. The background instructions rank mistakes and corrections first, and say to skip anything passing or already recorded.
- *Archival memory* in the 2023 paper was a searchable database the model wrote to by function call. The current source describes external files instead.
- *Status:* I read the prompts, not the code that runs them.

**LangMem** (local copy, last commit 14 December 2026).

- *Stores:* text or structured items in a LangGraph store.
- *Write trigger:* two paths, both implemented. In the "hot path" the AI agent calls `manage_memory` (`src/langmem/knowledge/tools.py:25-37`). Its default instructions include "Are working and want to record important context". In the background, a model call extracts memories from a conversation (`src/langmem/knowledge/extraction.py:217`).
- *Update and forgetting:* an update writes to the same key, and a delete removes the item (`tools.py:293-302`). LangMem itself keeps no old version.
- *The three kinds:* the guide presents semantic, episodic and procedural memory. In code, the first two go through the same extractor. The default memory is one text field described as "episode/fact/note/preference/etc." (`extraction.py:85-93`), and an "episode" is a form the developer supplies. Only procedural memory has its own mechanism, a prompt optimizer (`src/langmem/prompts/optimization.py:27`).
- *Mismatch:* the guide says recall "should combine similarity with 'importance'" and strength of use. I found no importance or strength field in `src/`, and results are sorted by the store's search score alone (`extraction.py:991-1003`).

**A-MEM** ([paper](https://arxiv.org/html/2502.12110)).

- *Stores:* one note per interaction, with the original text, time, keywords, tags, a written context and links.
- *Write trigger:* every new interaction. Nothing is chosen for significance.
- *Update and forgetting:* a model decides which nearby notes to link. It may then rewrite the context, keywords and tags of older notes, and the new version replaces the old. I saw no forgetting step in the parts I read.
- *Against its inspiration:* it borrows the form of the Zettelkasten (small linked notes) but not the act. In the original, a person writes in their own words after thinking. **Conclusion:** automatic linking skips the part the tradition says matters most.

**Generative Agents** ([paper](https://arxiv.org/html/2304.03442)).

- *Stores:* a stream of every observation, plus plans and reflections in the same stream.
- *Write trigger:* everything observed is written. Reflection starts when the importance scores of recent events add up to more than 150, about two or three times per simulated day.
- *Recall:* recency, importance and relevance, equally weighted. Recency decays by a factor of 0.995 per simulated hour since last use.
- *Forgetting:* old items sink in the ranking. I saw no deletion.
- *Measured:* removing reflection lowered how believable people found the behaviour (TrueSkill rating 29.89 with everything, 26.88 without reflection). This measures believability, not success at work.

**Reflexion** ([paper](https://arxiv.org/html/2303.11366)).

- *Stores:* short written lessons about a failed attempt.
- *Write trigger:* an evaluated attempt fails. The step is built in, not chosen.
- *Update and forgetting:* a sliding window with a fixed maximum, so old lessons drop out.
- *Measured:* on the 50 hardest Rust problems, success was 60% at baseline, 68% with tests and reflection, and **52% with reflection but no tests**. Reflecting without a check on reality made things worse. On the WebShop task it gave no significant gain.

**Anthropic's memory tool and Claude Code.**

- *Memory tool* ([documentation](https://docs.claude.com/en/docs/agents-and-tools/tool-use/memory-tool)): a folder of files that Claude views, creates, edits and deletes. The developer's own program does the storing. An added instruction tells Claude to look there first and to "record status / progress / thoughts etc".
- *Claude Code* ([documentation](https://code.claude.com/docs/en/memory)) has two parts. `CLAUDE.md` is written by people. "Auto memory" is written by Claude in four types (user, feedback, project, reference), with an index of which the first 200 lines or 25 KB load at the start of a session.
- *Its test for writing:* Claude "decides what's worth remembering based on whether the information would be useful in a future conversation", and skips anything it can derive from the code.
- *Update and forgetting:* files are edited or deleted by Claude or the user. If the index nears its limit, Claude is told to shorten it.
- *Dreams* ([documentation](https://platform.claude.com/docs/en/managed-agents/dreams), research preview): a background job reads a memory store and 1 to 100 past sessions, then writes a *separate* reorganized store. The input is never modified. That is a good pattern to copy.

**OpenAI's memory for ChatGPT** **[search excerpts only; OpenAI's help site was blocked]**.

- Saved memories the user asks for, plus insights gathered from past chats.
- In 2026 a background process called "dreaming" became the main path. It continually combines past chats into a summary the user can inspect.
- It is about the user. Nothing I saw describes the model keeping reflections of its own.

**Cognee** ([README](https://github.com/topoteretes/cognee), read; code not read).

- *Stores:* a graph of entities and relationships, plus searchable passages and a fast session store.
- *Write trigger:* an explicit `remember` call, or plugins that save each turn. When a session ends, `improve` distils lessons into permanent memory.
- *Forgetting:* an explicit `forget` for an item or a dataset.

**Others from 2025 and 2026 that matter.**

- **Hindsight** ([paper](https://arxiv.org/html/2512.12818)): the four stores described above. Its separation of evidence from opinion, with confidence that changes as evidence arrives, is the most useful idea here for a journal. Extraction is automatic.
- **ACE** ([paper](https://arxiv.org/html/2510.04618)): a growing "playbook" changed by small additions, because full rewrites cause "context collapse", where detail wears away. Its authors report +10.6% on tasks for AI agents.
- **Dynamic Cheatsheet** ([paper](https://arxiv.org/html/2504.07952)): the model curates its own notes after each problem. Claude 3.5 Sonnet rose from 23% to 50% on AIME 2024. Much of the most striking gain (GPT-4o from 10% to 99% on Game of 24) came from saving one reusable program. Smaller models gained little because they stored flawed strategies.
- **K-Dense BYOK** ([paper](https://arxiv.org/html/2610.00074)): keeps a lab notebook, covered next.

## Deliberate writing: what exists

### Who chooses to write

| How the write happens | Systems |
|---|---|
| Every event, by a program | Generative Agents (observations), A-MEM, Letta's message history |
| A background model picks | LangMem background path, Hindsight, Cognee `improve`, Letta reflection, ChatGPT dreaming [search excerpt] |
| A rule fires, then a model writes | Reflexion (on failure), Generative Agents (importance total above 150) |
| **The working AI agent chooses** | Letta blocks and files, LangMem hot path, Anthropic memory tool, Claude Code auto memory, K-Dense notebook, **private-journal-mcp** |

### Three closest to the owner's journal

1. **private-journal-mcp** ([source](https://github.com/obra/private-journal-mcp), and [a fork](https://github.com/2389-research/journal-mcp) used in the study below).
   - One tool, `process_thoughts`, with optional sections: reflections, observations, project notes, user context, technical insights, world knowledge.
   - Entries are dated text files, searchable by meaning. Its five tools offer no edit or delete, so in practice entries accumulate.
   - It has no importance score, no links between entries and no scheduled return to old entries.
   - *Caution:* the tool tells the model "Nobody but you will ever see this", yet the entries are ordinary files its user can open. A journal for this project should not make that promise.
2. **K-Dense BYOK's Living Lab Notebook** ([paper](https://arxiv.org/html/2610.00074)).
   - Each entry is a hypothesis, method, observation, decision or note, with optional confidence, tags and file references.
   - Observations link to hypotheses as supporting, refuting or neutral.
   - "Nothing in the history is ever erased": a correction is a new entry that supersedes the old one, linked both ways.
   - A separate log, which the AI agent has no tool to write to, records what was *done*. The notebook records what the AI agent *thought* it was doing.
   - It is more dutiful than a journal. The authors note an AI agent "can be made to write the entry as a condition of taking the step".
3. **Letta's self-edited memory.**
   - The AI agent is told to write corrected assumptions and patterns in its mistakes, and to link files so they can be found.
   - The aim differs: "make your future self act better, not just remember more", generalizing "rather than simply recording individual events". An undeveloped idea would not clearly qualify.

Claude Code's auto memory is a near fourth. Its test of future usefulness excludes exactly the entries the owner wants to protect.

### Importance scores, and who sets them

- **Generative Agents:** the model rates each memory from 1 to 10 when it is created, answering a fixed prompt about "poignancy". It is used for recall and to trigger reflection.
- **Hindsight:** confidence on opinions. This is strength of belief, not importance.
- **K-Dense:** optional confidence, set by the AI agent.
- **LangMem:** importance appears in the guide but not in the code I read.
- **private-journal-mcp, Claude Code auto memory, Anthropic memory tool:** none seen. The choice to write is the only signal.

**Conclusion:** I found no system in which the working AI agent records, in its own words, *why* an entry seemed significant.

### Does a journal help? The one direct study

Reed, Sugimura and Zangari (2389 Research), "AI Agents with Human-Like Collaborative Tools", September 2025 ([paper](https://arxiv.org/html/2509.13547)). They gave Claude Code a journal, a social feed, both or neither, on 34 Python exercises, with three passes for each of two models. The instructions were an open invitation: "Record whatever feels worth documenting", "No pressure".

| Journal only, compared with no tools | Sonnet 3.7 | Sonnet 4 |
|---|---|---|
| Cost, all problems, empty journal | −1.9% | −3.9% |
| Cost, all problems, journal already filled | −7.8% | −9.0% |
| Cost, hard problems, journal already filled | −27.8% | −40.0% |
| Same, **rerun one month later** | −14% | **−2%** |

- It did not show better answers. Completion was above 95% in every condition, so there was little room to improve. The gain is cost, turns and time.
- The AI agents wrote 1,142 journal entries and read 122. The authors take this as a sign that putting a problem into words helps by itself.
- Giving both tools together raised average cost by 15% to 52%.

Reasons for doubt:

- **Conclusion:** the "hard" problems were chosen because the *no-tools* runs were expensive on them. Such a group tends to look cheaper on any second measurement, so the hard-problem figures are probably inflated.
- **Conclusion:** the "filled" journal came from an earlier pass over the *same* exercises. It may hold near-solutions, so it does not show that insights carry over to new work.
- The authors say themselves that the estimates are "associative" and claim no proof of cause.
- The researchers built the tool they tested.

### Nearby evidence

- **For:** Reflexion, Dynamic Cheatsheet and ACE all report gains from lessons a model wrote for itself, on tasks with a clear right answer.
- **For, with a condition:** IBM's deployment report found the right amount depends on the model. A strong model gained 9.5 points from all 191 of its lessons. A weaker one did better with about 29 selected (55.4%) than with all 199 (51.2%) ([paper](https://arxiv.org/html/2611.26361)).
- **Against:** repository instruction files written by a model did not help coding AI agents. Average success fell by 0.5% and 2% on two test sets, and cost rose by 20% and 23% ([paper](https://arxiv.org/html/2602.11988)).
- **Against:** poor memories spread. AI agents tend to copy what a similar stored case did, errors included. Strict selection of what to store beat storing everything ([paper](https://arxiv.org/html/2505.16067)).
- **On lab notebooks:** K-Dense scored above two managed platforms on 20 prompts, but its authors designed, ran and scored the test, and did not isolate the notebook's effect. Notes2Skills found that turning *human* lab notebooks into instructions can launder "uncertain readings into firm actions" unless the author's uncertainty is carried along ([paper](https://arxiv.org/html/2606.11897)).

I found **no** study showing that an open-ended journal, kept for significance and not for a task, improves an AI agent's later work.

## What the note-taking traditions say

Matuschak's notes were opened directly. Luhmann, Ahrens and Tietze are quoted there. The lab notebook and commonplace book rest mostly on search excerpts.

### What makes a note worth keeping

- **It can grow.** Evergreen notes are "written and organized to evolve, contribute, and accumulate over time, across projects" ([Evergreen notes](https://notes.andymatuschak.org/Evergreen_notes)).
- **It is about one thing, and all of that thing** ([atomic](https://notes.andymatuschak.org/zNUaiGAXp21eorsER1Jm9yU)), filed by idea and not by project or source ([concept-oriented](https://notes.andymatuschak.org/z2hQEhqWkdRLL9JUwfawZZx)).
- **It is your own thinking**, in your own words. Matuschak contrasts this with commonplace books, which gather other people's passages ([comparison](https://notes.andymatuschak.org/zQvwwb95vzcHcpow3GWy5Wi)).
- **It need not prove itself at once.** Rough thoughts go to a [writing inbox](https://notes.andymatuschak.org/zUP4GuzPF33dWkZPiu9N6V5), kept clearly apart from finished notes. Some become lasting notes. Those that still do not interest after a few looks are archived or deleted.
- **The lab notebook uses a different test: completeness.** Guides ask for everything done, "good and bad", in dated order **[search excerpt]**. It protects the record against the writer's later opinion.

### How notes are linked

- Densely, and at the time of writing. Looking for links forces the writer to reread old notes and think about how ideas relate ([densely linked](https://notes.andymatuschak.org/zF8xCU4BwXwbmSyp7tmff9i)).
- By association, not a fixed set of categories. Sorting too early hides new categories ([associative ontologies](https://notes.andymatuschak.org/z8SU3r8xyZyvwRhyDdJasJ2)). The same note calls tags "an ineffective association structure".
- Luhmann, quoted there: compared with the structure of connections, "the importance of what has actually been noted is secondary".
- The commonplace book relied on an index. John Locke's method of 1685 indexed headings by first letter and following vowel **[search excerpt]**.

### How notes are revisited

- By writing the next note, since linking requires rereading.
- By a regular habit: Matuschak works through the inbox in a [morning writing practice](https://notes.andymatuschak.org/zUP4GuzPF33dWkZPiu9N6V5), and notes that inboxes only work if you trust how they are emptied.
- The measure of success is surprise: "If reading and writing notes doesn't lead to surprises, what's the point?" ([note](https://notes.andymatuschak.org/Notes_should_surprise_you)).

### What goes wrong

- **Piles that add up to nothing.** Most people use notes "as a bucket for storage or scratch thoughts" and after a year have "a pile of dissociated notes" ([note](https://notes.andymatuschak.org/zKGjQtsTKgscAoq271ZzKqw)).
- **Collecting in place of thinking**, the "Collector's Fallacy" (Christian Tietze). Saving feels like progress and buries what matters under what we "don't want to lose" ([note](https://notes.andymatuschak.org/zQm6XAB3XXrXLHzF7gahpJ2)).
- **Obsession with the system.** "'Better note-taking' misses the point; what matters is 'better thinking'" ([note](https://notes.andymatuschak.org/zAf4oNSV9qB38ncSvYEZGAb)).

### What carries over to an AI agent

- **Conclusion:** the traditions pull two ways. The lab notebook says never alter an entry. The evergreen note says keep revising it. They can be joined: journal entries stay as written, and a separate, later note develops the idea and links back. K-Dense and Anthropic's Dreams both follow the first half.
- **Conclusion:** the warning about unread notes applies directly. In the study above, writing outnumbered reading about nine to one.
- **Hypothesis:** the human benefit comes partly from the writer being changed by the writing. The model's weights are not changed by its notes; [one paper](https://arxiv.org/html/2604.27707) calls treating such notes as learning mistaking "a memo" for "a mind". If so, a journal entry helps later sessions *only* if it is read again. For an AI agent, the way back to an entry matters more than for a person.

## What the benchmarks and their critics show

### What the tests measure

- **LoCoMo** ([paper](https://arxiv.org/html/2402.17753)): questions about long invented conversations between two people, in five types, including time and trick questions. The two sides were played by language models and corrected by people.
- **LongMemEval** ([paper](https://arxiv.org/html/2410.10813)): 500 questions about chats between a user and an assistant. It tests finding facts, combining sessions, time, changed facts, and admitting not knowing.
- **Conclusion:** both ask "can you recall what was said?" Neither tests whether an AI agent works better, learns from a mistake or has a useful idea later. A high score says almost nothing about a journal.
- Newer tests move toward outcomes, for example MemoryArena, on tasks that depend on earlier ones ([described here](https://arxiv.org/html/2611.33005)).

### Results that trouble memory systems

| Finding | Who ran it |
|---|---|
| On LoCoMo, giving the model the whole conversation scored **72.9%**; Mem0 scored 66.9% and its graph version 68.4%. Mem0 was far faster and cheaper (slowest 5% of answers: 1.4 against 17 seconds) | [Mem0's own paper](https://arxiv.org/html/2504.19413) |
| On LoCoMo, plain search over raw text scored **74.6%** and the whole conversation 74.4%. The best memory system scored 71.8%, Mem0 67.9%, Zep 41.4%, LangMem 32.1% | [Leto's authors](https://arxiv.org/html/2611.33005), whose own system lost here |
| Under 150 conversations, the whole history scored 70–82% on the hardest cases, Mem0 30–45%. The advantage is clear for about 30 conversations, workable to about 150 | [Salesforce AI Research](https://arxiv.org/html/2511.10523) |
| An AI agent with ordinary file search scored 74.0% on LoCoMo | Letta, a vendor **[search excerpt]** |

### Results in their favour

- On LongMemEval, whose histories run to about 115,000 tokens, the order reverses. In the Leto study the whole history scored 51.6%, raw search 66.4%, Mem0 69.2%, Hindsight 70.0% and Leto 73.2%.
- LongMemEval's authors found models dropped 30% to 60% when given the full history instead of only the relevant sessions. The models dated from 2024.
- They also found that squeezing chats into single facts "harms overall performance due to information loss", though it helped when combining sessions.

**Conclusion:** short histories do not need a memory system. Long ones need *retrieval*, and most of the gain over the full history comes from that. Extracting and rewriting adds a few points at far fewer tokens. In the Leto study raw search used about eight times as many tokens as Leto.

### Criticisms

1. **Rewriting notes makes them worse.** "Useful Memories Become Faulty When Continuously Updated by LLMs" ([paper](https://arxiv.org/html/2605.12978), May 2026).
   - Usefulness first rises, then falls, and can end below having no memory.
   - On 19 puzzles GPT-5.4 solved perfectly without memory, it fell to 54% after consolidating notes, even with correct solutions supplied. Ten repeats showed the same drop. (The abstract words this as failing on 54%; the body says accuracy came "down to 54%". I follow the body.)
   - Simply keeping the original episodes stayed competitive. Given a choice, AI agents kept them and doubled the accuracy of those forced to consolidate.
   - The authors add that raw episodes cannot grow for ever. They advise treating them as the main evidence and consolidating only with care.
2. **The tests are too small.** LoCoMo, at about 20,000 tokens, fits easily inside a modern context window, so it cannot show that outside memory is needed ([Anatomy of Agentic Memory](https://arxiv.org/html/2602.19320)).
3. **The scoring is fragile.** In the same survey, A-MEM scored 0.116 by word overlap and about 0.5 by a model acting as judge, and the leading system changed with the judge's prompt.
4. **The answer key has errors.** An audit by Penfield Labs says 6.4% of LoCoMo's key is wrong, and that the judge accepted up to 63% of deliberately wrong answers **[search excerpt]**.
5. **Vendors test each other badly.** Zep says Mem0 set Zep up wrongly, and Mem0 disputes Zep's figures **[search excerpt]**. Across papers I opened, Zep's LoCoMo score is 66.0% (Mem0's paper) and 41.4% (Leto's). Setup and scoring differ, so scores from different papers should not be compared.
6. **Automatic writing is a security risk.** It can carry a one-time malicious instruction into later sessions ([paper](https://arxiv.org/html/2604.27707)).

## What seems not to exist, as far as this search found

- A journal for AI agents where the test is significance and usefulness may be unknown, *with* links between entries and a planned way of returning to them. private-journal-mcp has the first part. K-Dense has the links.
- A recorded reason for significance, written by the working AI agent.
- A sound test of whether journaling helps: random assignment, new tasks in the second round, and a comparison with writing that is thrown away. That last condition would separate the benefit of *writing* from that of *rereading*.
- Any benchmark for the owner's harder examples: an unexpected connection, a challenged assumption, an idea that ripens later.
- Evidence on how often AI agents should reread a journal, or what should prompt it.
- A settled term for deliberate externalization by an AI agent.

**What can be reused.** Conclusion, for the owner to weigh:

- the open invitation and sections of private-journal-mcp;
- from K-Dense, entry kinds, supporting and refuting links, and corrections that never erase;
- from Dreams, consolidation into a *separate* store;
- from Hindsight, confidence kept apart from evidence;
- from Matuschak, linking at the time of writing and a regular pass over unfinished entries.

These are design ideas. None has been shown to work in combination.

## Limits of this search

- **Blocked sites.** The session's network settings refused the medical library (PubMed Central), OpenAI's help site, Letta's and Zep's blogs, dev.to, The New Stack and others. Every claim from them is marked as a search excerpt. No psychology original was opened: Tulving, Conway and Renoult are reported through AI papers that cite them.
- **Reading was selective.** Long papers were read by abstract, method, results and search terms, not cover to cover. "I saw no…" means none in the parts read.
- **Code.** I read LangMem's code and the relevant tool file of private-journal-mcp. For Letta I read prompts only, and for Cognee the README only. A-MEM, Hindsight, ACE and K-Dense rest on their papers.
- **Self-interest.** Most results come from people who built one of the systems compared. The more independent sources here are the consolidation study, the Anatomy survey and the instruction-file study; I did not check their authors' interests.
- **Preprints.** Most papers are arXiv preprints and may not have been formally refereed. The consolidation study is listed at NeurIPS 2026 **[search excerpt]**.
- **Least sure of:** whether a deliberate journal for AI agents exists under a name I did not search for, and whether the journal study's savings would survive a fair test.
