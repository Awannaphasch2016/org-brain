# Zep, and its open-source engine Graphiti

Paths beginning `graphiti_core/`, `mcp_server/`, `tests/`, `examples/`, `README.md` or `MIGRATION.md` are inside `/home/user/research-corpus/memory/getzep_graphiti/`. Paths beginning `zep:` are inside `/home/user/research-corpus/memory/getzep_zep/`. I read code; I ran none of it. "Conclusion" marks what I infer; "hypothesis" marks what nobody has shown.

**The short answer.** Graphiti turns text into a graph of dated facts. It keeps the original text beside the facts and, when a new fact contradicts an old one, it puts an end date on the old one instead of deleting it. That dating is its distinctive mechanism. A deliberately written journal entry can be stored as an "episode" and its words survive, but the engine then does its real work on facts drawn out of the entry, using prompts that say never to extract abstract concepts or feelings. Reflections, lessons and half-formed ideas are what it is told to skip.

## State

**Graphiti (the engine)**
- Last commit in the local copy: 2026-12-21. Package `graphiti-core` 1.0.1, Python 3.11+ (`pyproject.toml`).
- Licence: Apache 2.0 (`LICENSE`).
- It is a library. You supply the database, the language model, the embedder and the service around it (`README.md:98-110`).
- Graph database, one required: Neo4j, FalkorDB, Amazon Neptune, or Relate (`graphiti_core/driver/driver.py:45-49`). Relate runs inside the Python process with no server; FalkorDB also has an embedded "Lite" form. Neptune also needs Amazon OpenSearch for text search. Kuzu, still named in older articles, was removed in 0.32.0 (`MIGRATION.md:289`).
- A language model and an embedding model are required for `add_episode`. Both default to OpenAI (`graphiti_core/graphiti.py:338-347`); Anthropic, Gemini and OpenAI-compatible local servers are supported.
- It ships reference MCP and REST servers, which the README says have no authentication and are not production deployments (`README.md`, "Reference MCP and REST servers").
- Usage telemetry is on by default and can be switched off (`README.md:936-986`).

**`getzep/zep` (the 449 MB repository)**
- Last commit in the local copy: 2026-11-17. Apache 2.0.
- **It is not the Zep server.** Its README says: "This repository is **not** Zep's product or service. It contains example code, agent harnesses, framework integrations, and tools" (`zep:README.md:28`).
- About 400 MB of it is saved output from LoCoMo benchmark runs (`zep:benchmarks/locomo/experiments/`). The rest is integrations (4.5 MB), examples (5.1 MB), a bulk-import tool, a default list of entity types, and an evaluation harness.
- I found no server code and no `legacy/` folder in this copy.

**Is the Zep server still open source?** No. An earlier self-hosted version, "Zep Community Edition", was discontinued. Search results quote Zep's notice as "deprecated and no longer supported", with old code moved to a `legacy/` folder ([notice](https://help.getzep.com/ce-deprecation-notice), [announcement](https://blog.getzep.com/announcing-a-new-direction-for-zeps-open-source-strategy/)). Both pages were unreachable from this session, so the wording is **not confirmed by a page I opened**. The local README independently confirms that the repository is not the product.

**What only the paid Zep service has**

| Paid only | Source |
|---|---|
| Built-in users, threads and message ingestion | `README.md:106` |
| Zep's own graph database service, "Konig" | `README.md:105` |
| Ready-made retrieval, dashboard, API logs, support and security guarantees, running in your own cloud | `README.md:100-111` |
| Search over "observations" (described only as "derived memories") and "thread summaries" | `zep:integrations/langgraph/python/src/zep_langgraph/tools.py:50-104, 135-143` |
| "Agent Skills": Zep compiles a reusable skill from the recorded trace of a successful task | `zep:README.md:21`; `zep:examples/python/agent-skills-banking/README.md` |

The service's own code is closed, so these are vendor descriptions and client code, not mechanisms I could inspect. Nothing below should be assumed true of the paid service unless it says so.

## What kind of memory it is, in one paragraph

Text goes in; a language model pulls out named things and one-sentence facts linking them; each fact gets dates; the original text is kept as the source. It is therefore two kinds at once. It is mainly **semantic** (facts and relations distilled from what happened), sitting on an **episodic** layer (the raw text, in time order). It becomes partly **autobiographical** only if you feed it one person's conversations, because each entity carries a running summary. It is **not procedural** in any strong sense: the MCP server has a `Procedure` entity type (`mcp_server/src/models/entity_types.py`), but that is a label on a node, not something executed or improved. The paid "Agent Skills" feature is the procedural part. It is **not deliberate memory by design**: an AI agent can choose to call the write tool, but nothing in the store records that an item was chosen, why, or how much it mattered.

## What it captures, and what triggers the capture

**The unit is an "episode"**: one piece of text or JSON handed in by a caller. Types are `message`, `json`, `text` and `fact_triple` (`graphiti_core/nodes.py:40-63`). A real example, from `examples/quickstart/quickstart_neo4j.py:83-128`:

```python
{'content': 'As AG, Harris was in office from January 3, 2011 – January 3, 2017',
 'type': EpisodeType.text,
 'description': 'podcast transcript'}
```

**Who decides to store it:** the calling program. The library has no hook and no background listener; something must call `add_episode` (`graphiti_core/graphiti.py:1388`). Three common arrangements:
- An application sends every message. This is the normal design.
- An AI agent calls the MCP tool `add_memory` (`mcp_server/src/graphiti_mcp_server.py:376`). The supplied usage rules tell it to save requirements, preferences, procedures and factual relationships (`mcp_server/docs/cursor_rules.md`).
- An AI agent or program writes one fact directly with `add_triplet`, skipping extraction (`graphiti_core/graphiti.py:2178`; MCP tool at `mcp_server/src/graphiti_mcp_server.py:889`).

**What is kept of the raw input:** all of it, by default, in the episode's `content` field. With `store_raw_episode_content=False` the content is blanked before saving (`graphiti_core/graphiti.py:971-972`).

## How it stores

**Nodes** (`graphiti_core/nodes.py`)

| Node | Fields beyond id, name, group, labels, `created_at` | Lines |
|---|---|---|
| Episode | `source`, `source_description`, `content` (raw), `valid_at` (when the original was created), `entity_edges`, `episode_metadata` | 103-117 |
| Entity | `name_embedding`, `summary`, `attributes` | 120-125 |
| Community | `name_embedding`, `summary` | 139-141 |
| Saga (a named, ordered series of episodes) | `summary`, first and last episode, two "summarized up to" markers | 155-165 |

**Edges** (`graphiti_core/edges.py`)

| Edge | Meaning |
|---|---|
| `RELATES_TO` | a fact between two entities (76-107) |
| `MENTIONS` | episode to the entities found in it |
| `HAS_MEMBER` | community to its entities |
| `HAS_EPISODE`, `NEXT_EPISODE` | saga to episodes, and the order between them |

**A fact has two kinds of time** (`graphiti_core/edges.py:81-104`):

| Question | Field |
|---|---|
| When did it become true in the world? | `valid_at` |
| When did it stop being true in the world? | `invalid_at` |
| When did the system record it? | `created_at` |
| When did the system mark it as ended? | `expired_at` |

There is also `reference_time` (the date of the episode it came from) and `episodes` (the ids of every episode that states it). That last list is the link from a fact back to its evidence.

**Custom types.** You can pass Pydantic models as entity types and edge types, plus a map of which edge types may join which entity types. The class description goes into the prompt and its fields become attributes. Field names may not clash with built-in ones (`graphiti_core/utils/ontology_utils/entity_types_utils.py`). Subtypes up to four levels deep are supported (`graphiti_core/utils/maintenance/entity_type_hierarchy.py`). Implemented; tested in `tests/test_type_hierarchy_ingestion.py`.

**How entities are extracted.** One model call, with a different prompt for messages, JSON and plain text (`graphiti_core/utils/maintenance/node_operations.py:309-331`). The plain-text prompt (`graphiti_core/prompts/extract_nodes.py:269-335`) says:

> You are an entity extraction specialist for unstructured text. NEVER extract abstract concepts, feelings, or generic words.

> Only extract entities specific enough to be uniquely identifiable — ask: "Could this have its own Wikipedia article or database entry?"

> When in doubt, do NOT extract.

**How entities are merged** (`graphiti_core/utils/maintenance/node_operations.py:822-962`, `dedup_helpers.py:353-413`):
1. Gather candidates: exact name matches, plus up to 15 entities whose name embedding scores at least 0.6.
2. If the caller configured identity fields (an email, say), match on those.
3. Exactly one candidate with the same normalized name: merge, no model call.
4. Near-identical spelling (letter-triple overlap of 0.9 or more): merge, no model call.
5. Everything unresolved goes to **one** shared model call. Its key rule: "Entities should only be considered duplicates if they refer to the *same real-world object or concept*" (`graphiti_core/prompts/dedupe_nodes.py:42-104`).

**How facts are extracted.** A second call receives the entity list, up to 10 earlier episodes, and the reference time. It returns source, target, relation name, a one-sentence `fact`, and dates (`graphiti_core/prompts/extract_edges.py:81-182`). Every fact must join two *different* entities. The prompt says to paraphrase: "Do not verbatim quote the original text, but every concrete noun, number, and descriptor in the source should survive".

## How it retrieves

`Graphiti.search` (`graphiti_core/graphiti.py:2046`) searches four things: facts (the default), entities, episodes and communities.

**Step 1, find candidates.** Each method fetches twice the requested number (`graphiti_core/search/search.py:288-315`):

| Method | Facts | Entities | Episodes | Communities |
|---|---|---|---|---|
| Text match (BM25) | yes | yes | **only this** | yes |
| Embedding similarity | yes | yes | no | yes |
| Walking the graph, up to 3 steps | yes | yes | no | no |

Source: `graphiti_core/search/search_config.py:62-91`.

**Step 2, combine and rank.** The default is reciprocal rank fusion: each list gives an item 1 divided by its position, and the scores are added (`graphiti_core/search/search_utils.py:214-233`). Alternatives are diversity ranking, number of episodes mentioning the item, a model-based relevance check, and distance from a chosen entity.

**Two places where the README says more than the code does:**
- *"Graph traversal" is not on by default.* Walking the graph is added only if the caller asks for it or passes starting nodes (`graphiti_core/search/search_config.py:244-257`), although `README.md:50` and `README.md:133` present it as part of hybrid search.
- *"Graph distance" is one step only.* `README.md:293` says "Reranking search results using graph distance". The query matches only direct neighbours of the centre entity (`graphiti_core/driver/operations/search_ops.py:947-964`), and everything else is tied at score 0 (`graphiti_core/search/search_utils.py:236-276`). The function's own docstring describes this accurately.

**Ended facts are returned by default.** Search applies no "current only" filter; the caller must filter on `invalid_at` or `expired_at` (`graphiti_core/search/search_filters.py:44-61`). The MCP fact search adds no such filter either (`mcp_server/src/utils/type_config.py:156-187`), but it does show the dates.

**What reaches the model, and when:** nothing automatically. The caller searches and decides what to insert. A helper formats facts with dates, entity summaries, raw episodes and communities into one block (`graphiti_core/search/search_helpers.py:21-66`). The paid service offers a ready-made context call.

## How it updates, consolidates and forgets

**When a new fact contradicts an old one**

1. For each new fact, search existing facts between the same two entities (possible duplicates), then across the whole group (possible contradictions) (`graphiti_core/utils/maintenance/edge_operations.py:399-469`).
2. Ask the model which are duplicated and which are contradicted. From `graphiti_core/prompts/dedupe_edges.py:36-106`:

   > Only mark a fact as contradicted when the NEW FACT and the existing fact cannot both be true.

   > Do NOT infer contradiction from recency alone, episode dates, meeting dates, weekly snapshots...

   > EXISTING FACT: "Alice works at Acme Corp as a software engineer" / NEW FACT: "Alice works at Acme Corp as a senior engineer" → contradicted

3. **Plain code, not the model, then applies the dates** (`graphiti_core/utils/maintenance/edge_operations.py:829-837`):

```python
# New edge invalidates edge
elif (
    edge_valid_at_utc is not None
    and resolved_edge_valid_at_utc is not None
    and edge_valid_at_utc < resolved_edge_valid_at_utc
):
    edge.invalid_at = resolved_edge.valid_at
    edge.expired_at = edge.expired_at if edge.expired_at is not None else utc_now()
    invalidated_edges.append(edge)
```

The old fact is saved again with its end dates. Its text and evidence links stay. If the *new* fact turns out to be the older one, because it arrived late, the new one is ended instead (lines 786-799).

Implemented. Tested with fake model replies: `tests/utils/maintenance/test_edge_dedup_scenarios.py:268` and `tests/ingestion/test_resolution_trace.py:142-168`. Those tests check the date logic, not whether a real model spots contradictions.

**Consequences I draw from that code (conclusions, not run):**
- If either fact has no `valid_at`, or both have the same one, a contradiction the model found has **no effect** and both facts stay current.
- If something becomes true again, its restatement can match the old *ended* fact and be merged into it, keeping the old end date. Nothing in the duplicate path excludes ended facts (lines 942-950, 1121-1133).

**A duplicate fact** is not stored twice; the new episode's id is added to the existing fact's evidence list.

**Entity summaries.** New facts are appended to the summary as plain text until it passes 2,000 characters. Then a model rewrites it to at most 1,000 (`graphiti_core/utils/maintenance/node_operations.py:1174-1249`; `text_utils.py:26`). The previous summary is overwritten, so **history is kept for facts but not for summaries**. Attributes on an entity are likewise updated in place.

**Communities.** Entities are grouped by which neighbours they share most edges with ("label propagation", `graphiti_core/driver/operations/graph_utils.py:30-79`). A model merges the member summaries pair by pair and names the group (`graphiti_core/utils/maintenance/community_operations.py:69-116`). This runs only when someone calls `build_communities`, which deletes and rebuilds that group's communities. Updating them during ingestion was removed in 1.0 (`MIGRATION.md:517-529`).

**Sagas.** `summarize_saga` keeps a running summary of a named series, reading only episodes added since last time (`graphiti_core/graphiti.py:532-717`).

**Forgetting.** I found no decay, expiry, importance score or automatic cleanup. Deletion is explicit. `remove_episode` deletes the episode, the facts only it supported and the entities only it mentioned, then rebuilds the summaries of surviving entities (`graphiti_core/graphiti.py:2337-2451`; tested in `tests/test_graphiti_mock.py:351-883`). It does not reopen facts that the deleted episode had ended (conclusion from reading the function).

## What it costs

**Model calls for one episode through `add_episode`** (counted from the code; retries excluded):

| Step | Calls |
|---|---|
| Extract entities | 1 |
| Extract facts | 1 |
| Merge entities | 0 or 1; possibly 1 more if fact extraction introduced new names |
| Check each new fact for duplicates and contradictions | 1 per fact, 0 if there is nothing to compare with or an exact match exists |
| Date a fact that came back with no dates | 0 or 1 per fact |
| Fill in custom attributes | 1 per entity whose type has fields; 1 per fact whose type has fields |
| Pick a subtype, if subtypes are defined | up to 4 per entity |
| Summarize entities | 1 per 30 entities that need it. A brand-new entity with no facts needs it; a short summary does not |

So: **a minimum of 2, plus roughly one per fact, plus roughly one per typed entity.** Worked example (my arithmetic): 4 entities and 5 dated facts, no custom types, in a graph with existing data, is about 2 + 1 + 5 = 8 calls. If those 4 entities have types with fields, as most of the MCP server's defaults do, it is about 12. There are also embedding requests for names and facts, and two hybrid searches per fact.

The bulk route is cheaper: one combined extraction call per episode by default, and dates handled in batches (`graphiti_core/graphiti.py:1685-1737`; `combined_extraction.py:273-311`).

**Retrieval:** no language model call by default, only one embedding of the query. The model-based ranker with the default OpenAI client makes **one small call per candidate**, so up to 20 for 10 results (`graphiti_core/cross_encoder/openai_reranker_client.py:65-119`; `search.py:398-408`).

**Published figures:** I found no published per-episode ingestion cost from Zep in either repository. Zep advertises retrieval under 200 ms for the paid service (`README.md:107`); its own saved LoCoMo runs show medians of 149 to 241 ms and 95th percentiles of 332 to 576 ms (`zep:benchmarks/locomo/experiments/*/experiment_summary.json`).

## Evidence that it works

**Every positive result I found was produced by Zep.** They measure the paid service, not a self-hosted Graphiti: the harness calls the `zep_cloud` client (`zep:benchmarks/locomo/evaluation.py:17-19`).

| Test | Result | Run by | Status |
|---|---|---|---|
| Deep Memory Retrieval | Zep 94.8%, MemGPT 93.4% | Zep | Paper abstract, local copy |
| LongMemEval | accuracy up by "up to 18.5%", latency down 90% against baselines | Zep | Paper abstract, local copy |
| LongMemEval, GPT-4o-mini | Zep 63.8%, full conversation 55.4% | Zep | Search result quoting Zep's blog; **not confirmed by a page I opened** |
| LoCoMo, December 2025 | 69.6% to 80.3%, 10 runs each | Zep | Saved results, local copy |

*Cautions on the first two.* The Deep Memory Retrieval gap is 1.4 points. "Up to 18.5%" is the best case, not the average. The paper is an arXiv preprint whose authors include Graphiti's maintainers.

*The December 2025 LoCoMo runs* show accuracy rising with how much is retrieved. All use `gpt-4o-mini` to answer and to grade:

| Facts / entities retrieved | Median context | Mean accuracy |
|---|---|---|
| 5 / 2 | 347 tokens | 69.6% |
| 10 / 2 | 504 | 73.7% |
| 15 / 5 | 756 | 77.1% |
| 20 / 20 | 1,378 | 80.1% |
| 30 / 30 | 1,997 | 80.3% |

They skip the disputed question category (`zep:benchmarks/locomo/evaluation.py:87-89`). The grading prompt tells the grader to "be generous". There is no other system in those folders to compare with.

**The dispute with Mem0** ([GitHub issue, which I opened](https://github.com/getzep/zep-papers/issues/5)):

| Zep's LoCoMo score | Claimed by |
|---|---|
| 84% | Zep, originally |
| 65.99% ± 0.16 | Mem0's paper, earlier Zep version |
| 58.44% ± 0.20 | Mem0, re-running Zep's code, May 2025 |
| 75.14% ± 0.17 | Zep, corrected, 10 runs, May 2025 |

- Mem0's co-founder said that Zep had counted correct answers from the "adversarial" category in the numerator while leaving that category out of the denominator.
- Zep's founder thanked them "for pointing out the error in our calculation" and corrected the score to 75.14%.
- Zep did not accept 58.44%. It said Mem0's setup "doesn't reflect how Zep works": searches run one after another instead of together, and timestamps passed in the wrong place. Mem0 answered that the timestamp field was missing from the client version it had used; Zep disputed that.
- Zep closed the issue on 19 May 2025 for inactivity. No neutral party settled it.

**What I conclude:** the 84% was wrong, by Zep's own admission. The true figure on equal terms is unknown, because each number comes from a vendor testing itself or a rival. LoCoMo itself is also contested: a [third-party audit](https://dev.to/penfieldlabs/we-audited-locomo-64-of-the-answer-key-is-wrong-and-the-judge-accepts-up-to-63-of-intentionally-33lg) claims that part of its answer key is wrong and that its grader accepts many intentionally wrong answers. I saw only its title in search results: **not confirmed by a page I opened.** I found no independent, peer-reviewed reproduction.

**None of this tests what the owner cares about.** These benchmarks ask factual questions about chats. None measures whether reflections or lessons are preserved or found again.

## Limits and failure modes

- **A failed ingestion can lose the raw text.** In the ordinary `add_episode` path the episode is saved only at the end, after all model calls (`graphiti_core/graphiti.py:1637`, `974`). The MCP server answers "queued" at once and holds the item in memory; after three retries for temporary errors, or at once for other errors, it logs "Dropped queued episode" (`mcp_server/src/services/queue_service.py:113-144`). The bulk path saves raw episodes first (`graphiti_core/graphiti.py:1826-1834`), and so does the optional concurrent mode (`graphiti_core/ingestion/phases.py:351-429`).
- **Raw episodes are the hardest thing to find.** They have no embedding, so only word matching works. The MCP server has no tool that searches episode text at all.
- **The MCP `get_episodes` tool does not do what its README says.** The README says "Get the most recent episodes" (`mcp_server/README.md:599`). The query takes the first N by random id and only then sorts those by date (`graphiti_core/driver/falkordb/operations/episode_node_ops.py:216`; `mcp_server/src/graphiti_mcp_server.py:756-762`). Once a group holds more than N episodes, recent ones can be missing.
- **Episode metadata is described as being "for filtering"** (`graphiti_core/nodes.py:114-117`), but episode search accepts no filters (`graphiti_core/search/search.py:672-683`). `add_episode` also has no parameter for it; it must be added afterwards.
- **Extraction is a model's judgement.** Missed entities, wrong merges and wrong contradictions enter the graph silently.
- **Only relations between two named things become facts.** An observation about one thing, or about none, has no natural place.
- **Order matters.** Episodes in one group should be added one at a time (`graphiti_core/graphiti.py:1471-1474`), unless concurrent mode is switched on.
- **Text search silently returns nothing for very long queries**, at about 128 words on Neo4j (`graphiti_core/search/search_utils_helpers.py:53-56`).
- **The reference servers have no access control**, and episode text goes to the model unfiltered, so a stored text can carry instructions (`README.md`, stated by the authors).

## Against a journal

**Could a deliberately written note be an episode?** Yes, unchanged, as a `text` episode through `add_memory` or `add_episode`. There is a deliberate-write path. It is a general write path, not one made for reflection.

**What the engine would then do to it.** Take an invented entry:

> "I assumed the migration failed because of the schema. It was the lock timeout. I keep blaming the thing I touched last."

1. Send it to a language model, with an instruction never to extract abstract concepts or feelings.
2. Probably extract little: perhaps nothing, perhaps "lock timeout" (hypothesis; I did not run it).
3. Look for facts joining two different named things. The third sentence, which is the actual lesson, is not one.
4. Merge any entities with existing ones, add any fact to their summaries, and compare it with old facts for contradictions.
5. Save the full text, dated, with links to whatever was extracted.

| | |
|---|---|
| **Kept** | The exact words, the event date, the recording date, the free-text source label, links to named things, and its place in a series if you use a saga |
| **Lost from the searchable layer** | The insight, the reason it mattered, uncertainty, tone |
| **Distorted** | A tentative idea can become a flat dated "fact". A change of mind can be recorded as one fact ending another, when the journal's value is the change itself. Saga summaries are told to drop "meta-language" and state facts directly (`graphiti_core/prompts/summarize_sagas.py`) |
| **Never recorded** | That the AI agent chose to write it, why, and how significant it judged it. There is no such field; you could put it in the text, the source label or the metadata |

**Ways to soften this** (all possible in the code; none tested by me for this purpose):
- Pass custom entity types such as `Lesson` or `Assumption`, with `custom_extraction_instructions`. The built-in "NEVER extract abstract concepts" text would still be there and would pull the other way. Prompts can be replaced (`LLMPromptOverrides`, `graphiti_core/llm_client/llm_runtime.py:99-165`), but then you maintain them.
- Save the entry with `graphiti.nodes.episode.save()` (`graphiti_core/namespaces/nodes.py:199-206`). That stores it with no model call and no extraction. It is then an ordinary database row with word search only, and a plain table would do the same job with less machinery.

**Conclusion.** Graphiti should not be the journal's home. The two fit together in one direction: keep the journal as the source of truth in its own table, and, *if* questions like "what did we believe about X in March?" become common, feed entries into Graphiti as a derived index that can be deleted and rebuilt. Three ideas are worth borrowing without adopting the system:
1. Separate "when it was true" from "when we wrote it down".
2. End a belief with a date and a pointer to what replaced it; never overwrite it.
3. Keep a link from every derived statement back to the text it came from.

## What I am least sure of

- **The paper's body.** arxiv.org could not be reached from this session, so I used the local abstract page and search results. I have not checked the per-category LongMemEval tables, the baselines, or the authors' stated limitations. Allowing arxiv.org, blog.getzep.com, help.getzep.com and dev.to in the session's network settings would let these be checked.
- **How the paid service differs inside.** Its code is closed. "Observations" in particular may be closer to a journal than anything in Graphiti; I know only the phrase "derived memories", which suggests a background process and not a deliberate act.
- **How often the date gaps bite.** The rule that undated or same-dated contradictions have no effect is plain in the code. How often a real model leaves dates blank is not something I could measure.
- **What the extractor would really do with reflective text.** My reading rests on the prompt's wording. A trial with 20 real journal entries would settle it quickly.
- **Mem0's cost criticism of Zep.** I looked for a published claim about the size of Zep's graph and delays after ingestion, could not confirm it, and left it out.
