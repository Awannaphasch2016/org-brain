# Mem0

All paths are relative to `/home/user/research-corpus/memory/mem0ai_mem0/` unless they start with `/`. "Source" = what the code or page says; "Conclusion" = mine; "Hypothesis" = untested. "LLM call" means a call to a text-generating model; embedding calls (text to vector) are counted separately.

**Read this first.** The Mem0 most articles describe, including the 2025 paper, is not the Mem0 in this repository. Release v2.0.0 (14 April 2026) replaced the "add, update, delete or no change" decision with add-only extraction, and removed the graph database from the open-source version (`docs/changelog/sdk.mdx:373-388`, `docs/migration/oss-v2-to-v3.mdx:16-19`).

## State

- **Last commit:** 2026-12-16. Python package version 2.2.1 (`pyproject.toml:7`). The local copy holds one commit only, so the older code could not be inspected.
- **Licence:** Apache 2.0 (`LICENSE`).
- **Needs, self-hosted:** a vector database (default Qdrant, `mem0/vector_stores/configs.py:7-10`), an embedding model, an LLM (default provider OpenAI, model name at `mem0/llms/openai.py:40`), and a local SQLite file `history.db` (`mem0/configs/base.py:42-44`). It is a library; a server is optional (`server/`). Entity matching needs the optional spaCy package, and keyword search on Qdrant needs `fastembed`; without them search falls back to meaning-similarity only (`docs/migration/oss-v2-to-v3.mdx:107-112`).

| | Open source (code here) | Paid or hosted platform (documentation only; its server code is not here) |
|---|---|---|
| Extract, search, update, delete, per-memory history | yes | yes |
| Verbatim storage (`infer=False`) | yes | yes |
| Expiry date | yes | yes |
| Entity matching to improve ranking | yes | yes, called "Graph Memory" |
| Marking an old fact as superseded, merging duplicates ("Dream") | **no** | all plans, including free |
| Writing higher-order "pattern memories" (Dream Synthesis) | **no** | Pro and above |
| Ranking down unused memories ("Decay") | **no**, raises an error (`mem0/memory/notices.py:134`) | opt-in |
| Ranking by event date | **no**, raises an error (`mem0/memory/main.py:817-818`, `1446-1447`) | yes |
| `app_id` scope, webhooks, export, feedback, summaries | **no** | yes |

Source: `docs/platform/platform-vs-oss.mdx`; `docs/platform/features/dream.mdx:23-27,112-121`. The hosted service has a free tier, so "platform-only" does not always mean "paid".

## What kind of memory it is, in one paragraph

Mem0 reads a conversation, has an LLM pull out short statements worth keeping, and finds the relevant ones later by similarity. It is mainly **semantic** memory (facts distilled from what happened) with a strong **autobiographical** lean: the prompt is written around a profile of one user. It is only weakly **episodic**: dated events are extracted as sentences, but the conversation itself is not kept beyond the last 10 messages. It has a small **procedural** feature that is really a summary of a run, and that the authors have marked for removal. It has a **deliberate** write path (`infer=False`), but the store treats a deliberate entry as one more fact. It is NOT a full record of events, NOT a typed knowledge graph, and NOT a system that decides which of two conflicting facts is true (in open source).

## What it captures, and what triggers the capture

**Unit:** one sentence or short paragraph, 15 to 80 words. The prompt's own example (`mem0/configs/prompts.py:719`):

> `{"id": "0", "text": "User's name is Marcus and was promoted to Senior Engineer at Shopify around August 12, 2025 after working toward it for two years"}`

A search result, as documented (`docs/open-source/python-quickstart.mdx`):

```json
{ "id": "mem_123abc", "memory": "Name is Alex. Enjoys basketball and gaming.", "user_id": "alex",
  "categories": ["personal_info"], "created_at": "2025-10-22T04:40:22.864647-07:00", "score": 0.89 }
```

(`categories` is a platform feature; I did not find the open-source `add` producing it.)

**Trigger:** in the library, the application calls `add(messages, ...)`. Nothing is captured on its own. The background LLM decides *what* to keep. Integrations add their own triggers:

- *Claude Code plugin:* hooks save messages and short test/build results locally, then a background worker sends a batch after every five exchanges or at session end, with `infer: True` hard-coded (`integrations/claude-code-plugin/README.md`; `integrations/claude-code-plugin/core/memory_core.py:2020`). It requires a platform key.
- *Hermes, OpenClaw, OpenCode plugins and the hosted MCP server:* the AI agent has an explicit add tool (see "Against a journal").

**The extraction prompt now in use** (`ADDITIVE_EXTRACTION_PROMPT`, `mem0/configs/prompts.py:468-944`; used at `mem0/memory/main.py:944`). Key sentences:

- `:472` "Your sole operation is ADD: identify every piece of memorable information and produce self-contained, contextually rich factual statements."
- `:474` "You extract from BOTH user and assistant messages."
- `:511` "If new information in New Messages is semantically equivalent to an Existing Memory with no meaningful new context, skip it."
- `:578` "**When in doubt, extract.** A slightly redundant memory is far less costly than a missing one."
- `:493` Do NOT extract: "Assistant meta-commentary about its own capabilities".
- `:612` On changes: "the memory MUST capture the transition — what the new state is AND what it replaces or changes from."
- `:679` "**No Fabrication**: Every detail must trace to the inputs."

If only `agent_id` is given, with no `user_id`, a suffix is added (`:947-957`, `main.py:943-946`): "Agent was informed that [fact]", "Agent recommended [X]".

**The add/update/delete/no-change prompt** (`DEFAULT_UPDATE_MEMORY_PROMPT`, `prompts.py:176-324`) is still in the file:

- `:177` "You can perform four operations: (1) add into the memory, (2) update the memory, (3) delete from the memory, and (4) no change."
- `:216` "**Update**: If the retrieved facts contain information that is already present in the memory but the information is totally different, then you have to update it."
- `:264` "**Delete**: If the retrieved facts contain information that contradicts the information present in the memory, then you have to delete it."
- `:295` "**No Change**: If the retrieved facts contain information that is already present in the memory, then you do not need to make any changes."

**It is dead code.** Its builder `get_update_memory_messages` (`:406`) has no caller in the `mem0/` package, only a test (`tests/configs/test_prompts.py`). The older fact prompts (`:15`, `:63`, `:124`) are likewise reachable only through helpers nothing calls (`mem0/memory/utils.py:15-33`).

**Mismatches between text and code** (open-source version):

1. The docstring of `add` says the LLM extracts facts "and decide whether to add, update, or delete related memories" (`main.py:790-791`). The code only adds.
2. The prompt asks for `linked_memory_ids` tying a new fact to the old one it changes or contradicts (`prompts.py:694-699`) and says this "enables the system to build a graph of related memories" (`:858`). The code reads only `text` and `attributed_to` from each item (`main.py:1017-1041`) and **discards the links**. The TypeScript version declares the field but I found no use of it. The map from short ids back to real ids is built and never read (`main.py:937-939`).
3. The prompt promises the LLM a user summary, recently extracted memories and up to 20 prior messages (`prompts.py:496-521`). The code passes neither of the first two, and at most 10 messages (`main.py:922`, `950-955`), each cut to 300 characters (`prompts.py:965-972`).

## How it stores

**1. Vector store: the memories.** One row per memory: a vector plus a payload with `data` (the text), `text_lemmatized`, `hash` (MD5 of the text), `created_at`, `updated_at`, optional `attributed_to`, `expiration_date`, `role`, `actor_id`, the scope ids, and any metadata the caller adds (`main.py:1030-1041`, `1981-1988`).

**2. Entity store: a second collection in the same vector database,** named `<collection>_entities` (`main.py:422-424`, `559-580`). Each row: `data` (entity name), `entity_type` (PROPER, QUOTED, TOPIC or IDENTIFIER), `linked_memory_ids`, scope ids (`main.py:1186-1191`). Entities come from spaCy language rules, not an LLM (`mem0/utils/entity_extraction.py:1-17`). Names match exactly or at similarity 0.95 or higher (`main.py:1164-1167`).

**3. SQLite `history.db`** (`mem0/memory/storage.py`):
- `history(id, memory_id, old_memory, new_memory, event, created_at, updated_at, is_deleted, actor_id, role)` (`:101-128`).
- `messages(id, session_scope, role, content, name, created_at)`, trimmed to the latest **10 per scope** (`:130-152`, `:278-291`).

**Is the graph the same information twice?**
- *Open source today:* there is no graph store. The setting was removed (`docs/migration/oss-v2-to-v3.mdx:41`), and a search of `mem0/` finds no graph store code (the Neptune Analytics files use a graph product only as a vector database). What remains is an index from entity name to memory ids. It repeats names, not facts, and holds no relation such as "works at".
- *Platform today:* "Graph Memory" is, by its own documentation, the same idea: "It does not assign typed, labeled relationships between entities" and "connections are inferred from co-occurrence rather than declared" (`docs/platform/features/graph-memory.mdx`). It changes ranking only.
- *The 2025 paper's graph variant:* this was a separate graph representation built from the conversation alongside the plain facts. Conclusion: substantially the same source information held in two forms. The paper's body and the old code were not available, so the detail is not confirmed by a page I opened. The abstract credits the graph with only "around 2% higher overall score" (`/home/user/research-corpus/web/mem0-paper.html`).

**Scoping** (`main.py:314-404`): at least one of `user_id`, `agent_id`, `run_id` is required. All that are given are stored on the memory, and searches filter on them.
- There is no separate "session" field; `run_id` plays that part.
- `actor_id` records the named speaker. It is set from a message's `name` only on the verbatim path (`:899-901`).
- Scope ids cannot be changed after creation (`:143-162`; tested, `tests/memory/test_main.py:439`).
- These are filters over one shared collection, not access control.

**Verbatim switch: yes, `infer=False`** (`main.py:882-916`). Each message is stored word for word, with no LLM call. Tested for embedding once (`tests/test_memory.py:682-712`) and for keeping role and speaker (`tests/memory/test_main.py:763-787`). Details that matter:
- Messages with role `system` are silently skipped (`:893-894`). A plain string is stored with role `user` (`:839-840`).
- No duplicate check, unlike the extraction path.
- **No entity links are made.** The path calls `_create_memory` (`:1975-2005`), which never touches the entity store. Links appear only if the entry's text is later edited (`:2110-2112`). Conclusion: a verbatim entry gets no entity boost in ranking.

**Procedural memory: exists, narrow, scheduled for removal.** `add(..., agent_id=..., memory_type="procedural_memory")` makes one LLM call that summarizes a run and stores the summary as an ordinary memory tagged `memory_type` (`main.py:855-864`, `2007-2050`). The prompt asks for a numbered log of actions and exact outputs (`prompts.py:326-359`). Conclusion: this is a record for resuming a task, closer to episodic; it does not distil a reusable "how to". The code says "TODO: Remove procedural-memory support in a future breaking release" (`main.py:853-854`). Omit `agent_id` and the request silently becomes normal extraction. Tests cover error handling and formatting only (`tests/test_memory.py:1512-1648`). `SEMANTIC` and `EPISODIC` are named in `mem0/configs/enums.py`, but `add` rejects both (`main.py:831-837`).

## How it retrieves

Implemented in `_search_vector_store` (`main.py:1642-1745`):

1. Embed the query and fetch `max(4 x limit, 60)` nearest memories within the scope.
2. Run a keyword search if the database supports it.
3. Extract up to 8 entities from the query and boost memories linked to similar entities (`:1747-1827`).
4. Score = (similarity + keyword + entity boost) / maximum possible. **Only memories found by similarity can appear**; keyword and entity matches re-order them but add none. Those under the similarity threshold (default 0.1) are dropped first (`mem0/utils/scoring.py:60-139`; `main.py:1680-1701`).
5. Optional re-ranking by a second model, off by default (`:1400`, `1514-1519`).

Default is 20 results. Age plays no part in the open-source score. `get_all` lists by scope with no sort option (`:1269-1276`, `1340-1391`).

**What reaches the model, and when:** the library returns a list; the application must insert it into the prompt. The Claude Code plugin searches once, on the first prompt of a session if it has 20 characters or more, and supplies up to five memories; after that Claude may call a search tool (`integrations/claude-code-plugin/README.md`).

## How it updates, consolidates and forgets

**A new fact that contradicts an old one**
- *Open source:* both stay, as equals. The new one may mention the change in its wording, but nothing marks the old one outdated and no link is kept. Mem0's documentation presents this as intended: "Nothing is overwritten or deleted. When information changes, both the old and new facts survive" (`docs/core-concepts/memory-evaluation.mdx:42`). It also admits the cost: "semantically similar prior facts can still surface alongside newer ones" (`:99`).
- *Platform (documented; code not available):* the old memory is marked superseded, hidden from search by default, and retained (`docs/platform/features/dream.mdx:58-62`).

**Duplicates:** the LLM is told to skip them; after that only identical text is caught, by hash, and only against the 10 most similar memories and the same batch (`main.py:928-933`, `1007-1026`).

**Explicit `update(memory_id, text)`:** overwrites the text and vector in place, and writes old and new text to `history` as an `UPDATE` (`main.py:2052-2114`). A test confirms the creation time is preserved (`tests/memory/test_main.py:608`).

**Explicit `delete`:** removes the row from the vector store, and writes the old text to `history` with `is_deleted=1` (`main.py:2116-2144`). So **the old value is kept in both cases**, readable through `history(memory_id)` but never searched. Two consequences: "deleted" text remains on disk in SQLite, and only `reset()` clears it (`storage.py:326-339`); and the history does not record the scope ids, so you need the memory's id to find it.

**Forgetting:** an optional expiry date hides a memory from reads but does not delete it (`main.py:442-451`, `1684-1685`; tested, `tests/test_main.py:139-156`). There is no merging, summarizing or decay in open source.

## What it costs

Counted from the code (one Python `add`):

| Operation | LLM calls | Embedding calls |
|---|---|---|
| `add`, default | **1** (`main.py:958`) | 1 for lookup, 1 batch for new facts, 1 batch for entities if any (`:927`, `:996`, `:1122`) |
| `add`, `infer=False` | **0** | 1 per message |
| `add`, procedural | 1 | 1 |
| `search` | **0** | 1, plus 1 batch if the query contains entities |
| `update` | 0 | 1, plus entity re-linking if the text changed |

If image reading is switched on, there is an extra LLM call for each message with image-style content (`main.py:866-867`, `mem0/memory/utils.py:186-226`). If batch embedding fails, it falls back to one call per item. The single extraction call carries a system prompt of about 475 lines every time. The old design used at least two LLM calls (extract, then decide); the migration guide says the change cut "extraction latency roughly in half" (`docs/migration/oss-v2-to-v3.mdx:23`; vendor claim).

Published, by the vendor: about 7,000 tokens of retrieved memory per question at a budget of **200 memories**, against a library default of 20 (`README.md:48-55`, `docs/core-concepts/memory-evaluation.mdx:12`).

## Evidence that it works

**Tested:** unit tests with simulated models and stores cover the mechanics (one search embedding and one batch embedding per `add`, `tests/test_memory.py:717-755`). They do not test whether the extracted facts are good. The `evaluation/` folder in this repository is empty; the evaluation code is said to be in a separate repository, which I could not open.

**Demonstrated, all run by Mem0:**

| Claim | Source | Caution |
|---|---|---|
| 26% relative gain over OpenAI's memory, 91% lower p95 latency and over 90% fewer tokens than full context, on LoCoMo | paper abstract, April 2025 | describes the old design |
| LoCoMo 92.5, LongMemEval 94.4 | `README.md:50-51` | current **platform** |
| BEAM 64.1 at 1M tokens, 48.6 at 10M | `docs/core-concepts/memory-evaluation.mdx:101-119` | at 10M: temporal reasoning 16.3, event ordering 20.2; contradiction resolution 35.7 at 1M and 32.5 at 10M |

Mem0 says the current scores "reflect Mem0's managed platform, which includes proprietary optimizations not available in the open-source SDK" (`README.md:55`). Conclusion: **there is no published score here for the open-source version alone.** The open-source migration guide nonetheless quotes 91.6 and 93.4 as the result of "these changes" without that warning (`docs/migration/oss-v2-to-v3.mdx:23`).

**Disputed.** Everything in this list comes from web search summaries. The session's network settings blocked arXiv, Zep's and Letta's blogs, and the GitHub issues, so each item is **not confirmed by a page I opened**.

- *Full context beat Mem0 in Mem0's own paper:* about 72.9 for giving the model the whole conversation, against 66.9 for Mem0, 68.4 with the graph and 66.0 for Zep (https://arxiv.org/abs/2504.19413; a third-party table quotes these figures). If right, the paper shows Mem0 to be cheaper and faster than full context, not more accurate.
- *Zep* says Mem0 configured Zep wrongly (wrong user model, timestamps put in the text, searches run one after another) and puts its own corrected score at 75.14 (https://blog.getzep.com/lies-damn-lies-statistics-is-mem0-really-sota-in-agent-memory/).
- *Mem0 replied* that Zep's earlier 84% was miscalculated, counting correct answers from an excluded category, and should be 58.44 (https://github.com/getzep/zep-papers/issues/5). Both companies sell competing products.
- *Letta* reports 74.0 on LoCoMo with a plain AI agent searching a file, against Mem0's best reported 68.5, and says Mem0 did not answer questions about how it ran the MemGPT comparison (https://www.letta.com/blog/benchmarking-ai-agent-memory). Letta is also a competitor.
- *A user issue* reportedly got about 0.20 when re-running Mem0's evaluation, traced to memories being stamped with today's date (https://github.com/mem0ai/mem0/issues/3944).
- *An audit of LoCoMo itself* reports 6.4% of the answer key is wrong and that the LLM judge accepts many wrong answers (https://penfieldlabs.substack.com/p/we-audited-locomo-64-of-the-answer).

Conclusion: LoCoMo comparisons between vendors are not a sound basis for choosing. These benchmarks also test recall of conversation facts; I found none that tests the value of deliberate notes or reflections.

## Limits and failure modes

- **Contradictions accumulate** in open source, with nothing marking the current fact.
- **The source is lost.** Memories hold no pointer to the message they came from, and the messages themselves are trimmed to 10 per scope. A bad extraction cannot be checked later.
- **Old conversations get today's date.** The prompt relies on an observation date, but open-source `add` rejects `timestamp` and never passes a date to the prompt, so it defaults to today (`main.py:817-818`, `950-955`; `prompts.py:1007-1013`). Importing past conversations will resolve "yesterday" wrongly.
- **Silent degradation:** missing spaCy or `fastembed` quietly reduces search to similarity only; entity-link failures are logged and ignored (`main.py:1203-1204`); unreadable LLM output is logged and returned as "nothing extracted" (`:984-991`).
- **Mixing modes duplicates.** The documentation warns that storing the same fact with `infer=True` and `infer=False` can save it twice (`docs/core-concepts/memory-operations/add.mdx:42`).
- **Over-capture by design:** "When in doubt, extract."
- **Fast-moving:** the central algorithm and the graph feature were both replaced within about a year of the paper.

## Against a journal

**Could it hold a journal entry unchanged? Yes, with `infer=False`.** The text is kept word for word, at no LLM cost, with a date, an `agent_id`, a `run_id` and free metadata such as `{"kind": "lesson"}`, which can be filtered on.

**With the default `infer=True`, no.** The entry would be split into 15-80 word statements and recast in the third person ("Agent learned that ..."). The prompt extracts "factual statements" and skips assistant meta-commentary. Conclusion: tentative ideas, doubts and the reasoning joining two observations are what is most likely to be lost.

**What would be lost or weaker even with `infer=False`:**
- *Significance:* no field says why the entry mattered; it would be caller-defined metadata that ranking ignores.
- *Reading in order:* no sorted listing. A journal is read by date as well as by topic, and Mem0 offers topic only.
- *Links:* an entry cannot formally refer to another; and verbatim entries get no entity links.
- *Findability:* a long entry becomes a single vector. Hypothesis: a long reflection covering several subjects will be found less reliably than a short fact.
- *Permanence:* an entry can be overwritten in place. The old text survives only in the separate history file.
- *Authorship:* a plain string is stored with role `user`. The caller must pass role `assistant` to show that the AI agent wrote it.
- *Mixing:* unless kept in its own collection or tagged, a hunch would be returned beside extracted facts with nothing to tell them apart.

**Is there a deliberate-write path for the AI agent? Yes, implemented, in several integrations:**

| Integration | Behaviour |
|---|---|
| Hermes | tool `mem0_add`: "Store a durable fact about the user, verbatim (no LLM extraction)" (`integrations/hermes-plugin-mem0/__init__.py:433-441`, `345-346`) |
| OpenClaw | tool `memory_add`: "Do this proactively, without being asked"; verbatim in skills mode, after a noise filter (`integrations/openclaw/tools/memory-add.ts:14`, `37-40`, `57-73`) |
| OpenCode | tool `add_memory` with an optional `infer` setting (`integrations/opencode-plugin/opencode-mem0.ts:380-421`) |
| Hosted MCP server | tool `add_memory` (`docs/platform/mem0-mcp.mdx`; its code is not here, and the page does not say whether verbatim is offered) |
| **Claude Code plugin** | **none**: "there is no separate write command" (`integrations/claude-code-plugin/skills/remember/SKILL.md`). Claude restates the fact in its reply and hopes extraction picks it up |

But these tools ask for **durable, useful facts, mostly about the user**. OpenClaw's rules go directly against the journal idea: an entry must pass "FUTURE UTILITY" and "FACTUAL", and "vague impressions" are to be skipped (`integrations/openclaw/skills/memory-triage/SKILL.md:75-87`). The owner wants entries kept "even when their future usefulness is not immediately apparent". It does list "Lessons learned" as worth keeping (`:146-147`).

Conclusion: Mem0 supplies the *plumbing* for a journal (store verbatim, tag, scope, search by meaning) but not the *practice* (author's judgement of significance, reading in order, links between entries). For a project that already has its own database, that plumbing is small. The sounder arrangement is to keep the journal as the original record elsewhere and, only if similarity search over it is wanted, copy entries into Mem0 with `infer=False` as a rebuildable index.

## What I am least sure of

1. **The paper's body and all outside criticism.** I read only the abstract; the rest is from search summaries. Allowing `arxiv.org`, `blog.getzep.com`, `www.letta.com` and GitHub pages in the session's network settings would settle it.
2. **What the platform really does.** Superseding, merging, synthesis and decay are described in documentation; the server code is not published here.
3. **How the old update and graph stages behaved in practice.** Only the unused prompt survives in this copy.
4. **How well the current open-source version performs.** I found no published score for it.
5. **`get_all` ordering.** The library applies no sort, but a particular vector database may return its own order; I did not check each one.
6. **The TypeScript version.** I compared only parts of it. Its add path looks the same, including `infer`.
