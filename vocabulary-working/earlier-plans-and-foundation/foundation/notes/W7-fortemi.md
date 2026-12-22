# W7 — Fortémi: source reading notes

Reader: W7-fortemi. Date: 2026-12-21. Read-only reading of a shallow clone of
`github.com/Fortemi/fortemi` at commit `0500f47` ("fix(mcp): lock cross-spawn to a
patched 7.x release"). All paths below are relative to the repository root unless
they begin with `/`. Nothing in the repository was run. The repository's own
`CLAUDE.md`, `AGENTS.md`, `AIWG.md` were treated as material, not instructions.

Scope read is listed in section 13. "By my reading" marks an inference from
code rather than a quoted fact.

---

## 1. What Fortémi is

`README.md:7`: "A normalized data schema plus data-science and processing
tooling for turning messy organizational data into searchable, linkable,
provenance-aware structures. Knowledge management, RAG, agent memory, and
team-documentation workflows are use cases built on the same substrate. Built in
Rust."

`README.md:42`: "Built for privacy-first, edge-first deployment. No cloud
dependency. Runs on commodity hardware with 8GB GPU VRAM. ~160k lines of Rust +
18k lines of MCP server (Node.js)."

Components (`README.md`, "Architecture" table, and `crates/`):

Components (`README.md` "Architecture" table; `crates/`): `matric-api` (Axum REST
API, port 3000; also hosts most job handlers in `handlers/jobs.rs`, 12,289
lines), `matric-search` (lexical + vector + RRF + MMR), `matric-jobs` (worker and
media adapters), `matric-inference` (Ollama, OpenAI, OpenRouter, llama.cpp),
`matric-db` (sqlx over PostgreSQL + pgvector + PostGIS), `matric-crypto`, and
`mcp-server/` (Node.js, port 3001). The bundle adds `redis`, `whisper`,
`pyannote` and `gliner` services (`docker-compose.bundle.yml:58–236`).

Who it is for, in its own words (`README.md:36`): "**Single user with a laptop?**
HotM is the right answer. **Team, fleet of agents, or backend service?** Stay
here." HotM is a separate desktop application that bundles the same API.

The code base still carries its earlier name: crates are `matric-*`, and the
SKOS migration header reads "matric-memory Database Schema".

---

## 2. Data model

Source: `migrations/20260102000000_initial_schema.sql` (554 lines) plus the
migrations named in each row. Later migrations add `tenant_id` to almost every
table and change id defaults to `uuidv7()`; the table shows the original shape
plus the additions I read.

| Entity | Table(s) | Identity | Key columns | Immutable? | References |
|---|---|---|---|---|---|
| Note | `note` (initial_schema:112–130) | UUID | `collection_id`, `format`, `source`, `title`, `metadata JSONB`, `starred`, `archived`, `deleted_at`, `access_count`, `owner_id`, `tenant_id`, `visibility` enum (`private`/`shared`/`internal`/`public`) | No. Soft-delete via `deleted_at`. | collection |
| Original content | `note_original` (146–152) | `note_id` PK (one per note) | `content`, `hash`, `user_created_at`, `user_last_edited_at`; later `version_number` | Commented "Original note content (immutable)" but it is updated in place; a trigger snapshots the old row first (see history row). | note |
| Current machine revision | `note_revised_current` (155–161) | `note_id` PK | `content`, `last_revision_id`, `ai_metadata JSONB`, `tsv tsvector GENERATED ALWAYS AS (to_tsvector('english', content)) STORED` | No, overwritten per revision. | note |
| Revision history | `note_revision` (164–179) | UUID | `parent_revision_id` (self-reference, a chain), `revision_number`, `content`, `type` default `'ai_enhancement'`, `summary`, `rationale`, `model`, `is_user_edited`, `generation_count` | Append-style. | note, parent revision |
| User-content history | `note_original_history` (`20260118100000_dual_track_versioning.sql:16–26`) | UUID; unique `(note_id, version_number)` | `content` (with YAML front matter of the tag snapshot), `hash`, `created_by` (`'user'`/`'restore'`/`'import'`) | Rows are deleted past a cap: `versioning_max_history` default 50 (lines 39–42, 81–93). | note |
| Chunk + embedding | `embedding` (initial_schema:246–255) | UUID; unique `(note_id, chunk_index)` | `chunk_index`, `text`, `vector vector(768)`, `model`; later `embedding_set_id`, `vector_kind` (e.g. `'body_chunk'`), `tenant_id` | Regenerated. | note, embedding set |
| Flat tag | `tag`, `note_tag` (190–201) | `name` text PK | `note_tag.source` default `'manual'` | No. | note |
| Concept scheme | `skos_concept_scheme` (`20260118000000_skos_tags.sql:93–122`) | UUID; `notation` unique, `uri` unique | `title`, `creator`, `publisher`, `version`, `is_active`, `is_system`, `embedding` | No. | — |
| Concept | `skos_concept` (125–177) | UUID; unique `(primary_scheme_id, notation)` | `status` enum, `promoted_at`, `deprecated_at`, `deprecation_reason`, `replaced_by_id`, `note_count`, `depth`, `broader_count`, `antipatterns tag_antipattern[]`, PMEST `facet_type`, `embedding` | No. | scheme, replacing concept |
| Concept label | `skos_concept_label` (180–202) | UUID | `label_type` (`pref_label`/`alt_label`/`hidden_label`), `value`, `language`, `tsv` | — | concept |
| Concept relation | `skos_semantic_relation_edge` (228–248) | UUID; unique `(subject_id, object_id, relation_type)` | `relation_type` (`broader`/`narrower`/`related`), `inference_score`, `is_inferred`, `is_validated`, `created_by` | — | concept × 2 |
| Note ↔ concept | `note_skos_concept` (297–314) | PK `(note_id, concept_id)` | `source` (`'manual'`, `'ai'`, `'import'`, `'rule'`), `confidence`, `relevance_score`, `is_primary`, `created_by` | — | note, concept |
| Link | `link` (initial_schema:204–216) | UUID | `from_note_id`, `to_note_id` XOR `to_url` (CHECK), `kind` text, `score REAL`, `metadata JSONB` | No (graph maintenance prunes). | note × 2 |
| Provenance edge | `provenance_edge` (initial_schema:258–265; `20260126000000_provenance_tracking.sql`) | UUID | `revision_id`, `source_note_id`, `source_url`, `relation` text | Append-style. | revision, note |
| Provenance activity | `provenance_activity` (`20260126000000_provenance_tracking.sql:24–33`) | UUID | `note_id`, `revision_id`, `activity_type`, `model_name`, `started_at`, `ended_at`, `metadata JSONB` | Append-style. | note, revision |
| External source identity | `source_identity`, `source_import_run`, `source_import_batch` (`20260903010000_source_addressed_note_upsert.sql:8–75`) | unique `(tenant_id, source_namespace, external_id)` | `note_id`, `content_digest` (`sha256:…`), `import_run_id`, `source_schema_version` | Idempotency journal. | note, tenant |
| Job | `job_queue` (initial_schema:272–291), `job_history`, later `job_attempt` | UUID | `job_type` enum, `status` enum, `priority`, `payload`, `result`, `error_message`, `retry_count`, `max_retries` default 3; later `next_attempt_at`, `failure_class`, `failure_code`, `cost_tier` | — | note |

Not tabulated (see sections 5, 6, 8): `skos_audit_log` and `skos_concept_merge`; the spatial/temporal `provenance` tables; `tenant_registry`; `archive_registry` (one PostgreSQL schema per memory); `note_share_grant` (per-note read/write/admin grants with expiry); `collection`; `skos_mapping_relation_edge` (links to external vocabularies), `skos_concept_note` (definition, scope note, history note, change note per concept), `embedding_set` / `embedding_config` (named subsets of notes with their own model, dimension, chunk size 1500 and overlap 200), `note_template`, `document_type`, `activity_log`.

Two observations on the model:

- There is **no claim, statement, decision or rule entity**. The atom is the
  note. Everything else (chunk, tag, link, revision) hangs off a note.
- A chunk is a row of `embedding` (its `text` column); there is no separate
  document or chunk table.

---

## 3. Retrieval: how "hybrid" actually works

### 3.1 Flow

`crates/matric-search/src/hybrid.rs:430–660` (`search_on_connection`):

1. Lexical query (if `fts_weight > 0`): a strict query, then, under a
   "minimum_should_match" policy, an OR re-run of the terms
   (`&terms.join(" | ")`, line 478) appended behind the strict hits.
2. Vector query (if `semantic_weight > 0` and a query embedding exists), then a
   similarity floor (lines 510–527).
3. `rrf_fuse(lists, candidate_limit * 3)` (line 562).
4. Optional MMR diversity re-rank when `diversity > 0` (lines 568–601).
5. Chunk/chain de-duplication, then a stable partition that puts notes matching
   all query terms ahead of partial matches (lines 606–615).

Fusion happens **in application code (Rust), over two separate SQL result
lists**. It is not a single SQL query.

### 3.2 Lexical ranking — called BM25, implemented as `ts_rank`

`crates/matric-db/src/search.rs:181–196`:

```
// BM25F field-weighted scoring: title (A=1.0) > tags (B=0.4) > content (C=0.2)
// ... then ts_rank with normalization flag 32 (divides by rank + 1) for BM25-like behavior.
ts_rank(
    setweight(COALESCE(to_tsvector('public.matric_english', n.title), ''::tsvector), 'A') ||
    setweight(COALESCE((SELECT to_tsvector('public.matric_english', string_agg(tag_name, ' ')) FROM note_tag WHERE note_id = n.id), ''::tsvector), 'B') ||
    setweight(nrc.tsv, 'C'),
    websearch_to_tsquery('public.matric_english', $1),
    32
) AS score
```

The README and feature list say "BM25". The code uses PostgreSQL's built-in
`ts_rank`, which has no inverse-document-frequency term and no corpus
statistics; the code comment itself says "BM25-like". Honest label: **weighted
`ts_rank` over title/tags/content with `websearch_to_tsquery`**. This is a
useful finding for the designer: the lexical half needs no extension at all.

The text searched is `note_revised_current.tsv` — the **machine-revised**
content, not the original.

### 3.3 Vector similarity

- Operator: cosine distance `<=>` (`crates/matric-db/src/embedding_storage_contract.rs:66,188,192`),
  with `halfvec(1024)` casts for some sets.
- Floors, `hybrid.rs:33` and `:40`: `MIN_SEMANTIC_SIMILARITY: f32 = 0.3` when
  lexical also matched; `MIN_SEMANTIC_SIMILARITY_NO_FTS: f32 = 0.55` when it did
  not. The comment explains why: "In small corpora, embedding models produce
  cosine similarity 0.3-0.5 even for completely unrelated text". A good,
  transferable detail for a small corpus.
- Index: `ivfflat` in the initial schema (line 384), HNSW (`m` 16) later.

### 3.4 Fusion parameters

`crates/matric-search/src/rrf.rs:16`: `pub const RRF_K: f32 = 20.0;` with the
comment "K=20 emphasizes top-ranked results more strongly than the original K=60
default." Score per list (line 45): `1.0 / (RRF_K + (rank as f32) + 1.0)`, summed
per note, then normalised by `num_lists / (RRF_K + 1.0)` (line 63). Ties break
on UUID order.

By my reading, the `fts_weight` / `semantic_weight` settings (default 0.5 / 0.5,
`hybrid.rs:140–141`) **do not change the fused order**. `apply_weights`
(`hybrid.rs:682–689`) multiplies each hit's `score` by the weight, but
`rrf_fuse` uses only the position in the list (`enumerate()` rank) and never
reads `hit.score`. Multiplying a sorted list by a positive constant does not
reorder it. So the weights act as on/off switches (zero disables a list). The
crate also exports `adaptive_rrf`, `adaptive_weights`, `rsf_fuse` and a ColBERT
re-ranker (`crates/matric-search/src/lib.rs:52–68`); I found no call site for
them in the main search path by grep.

### 3.5 Graph in retrieval

The README diagram shows "Graph traverse" feeding RRF, and
`crates/matric-core/src/defaults.rs:487–493` defines tri-modal weights
(semantic 0.5, lexical 0.3, graph 0.2). In `hybrid.rs` only two lists are ever
fused. By my reading, graph traversal is a separate capability (`explore_graph`,
`/api/v1/graph`), not expansion of search results; `memory_search.rs` was not
read and may hold a tri-modal path.

### 3.6 Filters

`crates/matric-core/src/search.rs:46–76`, `StrictTagFilter`:
`required_concepts` ("AND logic - must have ALL"), `any_concepts` ("OR logic"),
`excluded_concepts` ("NOT logic"), `required_schemes` ("scheme isolation"),
`excluded_schemes`, and the same three for plain string tags. A wider
`StrictFilter` (`unified_filter`) adds owner/tenant/visibility and metadata
predicates "applied before candidate ranking" (`hybrid.rs:76–78`). The point of
"strict": the filter is a WHERE clause on candidates, not a ranking boost.

### 3.7 Multilingual

Stemming for Latin scripts; bigram/trigram matching for CJK (`pg_bigm` optional, else `pg_trgm`); trigram matching for emoji (`README.md`, "Multilingual Support"). Thai is not mentioned in what I read.

### 3.8 What is embedded, with which model

- Unit: chunks of a note. `crates/matric-core/src/defaults.rs:15,21`:
  `CHUNK_SIZE = 1000`, `CHUNK_OVERLAP = 100`; overridden per document type and
  per embedding config.
- Text: revised content if present, else original
  (`crates/matric-api/src/handlers/jobs.rs`, EmbeddingHandler, comment "Use
  revised content if available, otherwise original"). Composition is title +
  content by default; the comment explains why tags were removed: "including
  tags created artificial topic-cluster gravity in the graph — notes sharing
  tags clustered in vector space regardless of content similarity."
- Model: `defaults.rs:34,37`: `EMBED_MODEL = "nomic-embed-text"`,
  `EMBED_DIMENSION = 768`. Served by Ollama by default.
- Concepts and schemes also carry their own `embedding vector(768)`.
- External model service: required for anything beyond lexical search.
  `README.md`: without a reachable inference provider "`GET /health` will report
  `capabilities.inference.available: false` — no chat, no embeddings, no
  auto-linking. Full-text search still works." The provider can be a hosted API
  (OpenAI, OpenRouter) instead of a local GPU.

---

## 4. Semantic relationships between notes

Created three ways, all by a job, none by a person through a typed form:

1. **By similarity threshold.** `defaults.rs:612`: `SEMANTIC_LINK_THRESHOLD: f32 = 0.7`;
   `:617` `SEMANTIC_LINK_THRESHOLD_CODE: f32 = 0.85`. The linking job writes a
   forward and a backward row with `kind = "semantic"` and `score` = similarity
   (`handlers/jobs.rs:4290–4330`, `create_tx(&mut tx, hit.note_id, note_id, "semantic", hit.score, None)`).
   An alternative strategy `HnswHeuristic` selects k nearest neighbours with
   `k = log₂(N)` clamped (`defaults.rs:692–732`), with an optional blend:
   "Blended score = (embedding_sim * (1 - tag_boost_weight)) + (tag_overlap * tag_boost_weight)".
2. **By wiki syntax in the text.** The same job parses `[[links]]` and writes
   `kind = "wiki"`, `score = 1.0`, `metadata = {"wiki_title": …}`
   (`handlers/jobs.rs:4399–4420`). This is the only person-authored link, and it
   is authored by writing text.
3. **By reference extraction** (`reference_extraction` job; handler not read).

Typing: `link.kind` is free text (`TEXT NOT NULL`), not an enum; the values I
saw are `semantic` and `wiki`. Links are stored directed (`from_note_id`,
`to_note_id`) but semantic links are written in both directions, so they are
effectively undirected and untyped ("is similar to"). There is no `supports`,
`contradicts`, `supersedes`, `derived-from` between notes.

A second job (`graph_maintenance`) prunes and clusters the graph (SNN, PFNET,
Louvain); code not read.

---

## 5. Controlled vocabularies

**It is SKOS, faithfully.** Header of `migrations/20260118000000_skos_tags.sql:2–10`:
"W3C SKOS-Compliant Hierarchical Tag System … with PMEST facets, validation
rules, and anti-pattern detection." Concept schemes, `broader`/`narrower`/`related`,
`prefLabel`/`altLabel`/`hiddenLabel` per language, documentation notes
(`definition`, `scope_note`, `history_note`, `change_note`), mapping relations to
external vocabularies, and Turtle export (`/api/v1/concepts/schemes/{id}/export/turtle`).
One preferred label per concept per language is enforced by a partial unique
index (lines 200–202).

Governance mechanisms actually present:

- **Status workflow.** `tag_status` enum (lines 69–74): `'candidate'` ("Proposed,
  not yet approved"), `'approved'`, `'deprecated'`, `'obsolete'` ("No longer
  valid, kept for history"). Deprecation carries `deprecation_reason` and
  `replaced_by_id`.
- **Promotion is automatic, by usage count, not by a person.** Lines 626–636:
  "Auto-promote if literary warrant met (3+ notes) and still candidate …
  `WHEN status = 'candidate' AND note_count + 1 >= 3 THEN 'approved'`". No
  approver, no approval record. A machine that tags three notes with a new
  concept has approved it.
- **Structural limits by trigger.** "Polyhierarchy limit exceeded: concept
  already has 3 broader concepts" (line 487); "Depth limit exceeded … maximum
  depth of 5" (496); "Circular hierarchy detected" (501); breadth limit 10,
  later raised to 200 by `20260218000000_raise_skos_breadth_limit_200.sql`.
- **Anti-pattern flags** computed per concept (lines 674–727): `orphan`,
  `under_used`, `too_broad`, `too_deep`, `polyhierarchy_excess`,
  `missing_labels`, `circular_hierarchy`; surfaced by a
  `skos_governance_dashboard` view (line 831).
- **Merge** with history (`skos_concept_merge`; `merge_concepts` in
  `crates/matric-db/src/skos_tags.rs:2186`) and an audit log with
  `actor_type` (`user`/`system`/`ai`).

Who may add a concept: anyone with write scope, and the tagging model. There is
no role that owns a scheme. Assignment to notes is by both person and model:
`note_skos_concept.source` distinguishes them, and the tagging job writes
`source: "ai_auto"`, `confidence: Some(AI_TAGGING_CONFIDENCE)` — a fixed
constant 0.8 (`defaults.rs:626`), not a measured confidence — with the first
extracted concept marked `is_primary` (`handlers/jobs.rs`, ConceptTaggingHandler,
comment "Resolve or create hierarchical SKOS concepts and tag the note").
Concept extraction is a cascade: GLiNER entity model → fast model → standard
model.

---

## 6. Provenance

Three separate things carry the word:

1. **Revision lineage (W3C PROV terms).** `migrations/20260126000000_provenance_tracking.sql:3–6`:
   "Based on W3C PROV-DM … prov:wasDerivedFrom - content derived from source
   notes; prov:wasGeneratedBy - content generated by AI revision activity;
   prov:used - AI revision used context from related notes". `provenance_edge`
   links a `note_revision` to a `source_note_id` or `source_url` with a
   `relation` text ("wasDerivedFrom, used, wasInformedBy").
   `provenance_activity` records `activity_type` ("ai_revision,
   title_generation, context_update, concept_tagging"), `model_name`,
   start/end, and metadata "(revision_mode, token counts, etc.)". Every job
   handler I read opens one (`start_job_provenance(...)`).
2. **Capture context** for files and notes: where (PostGIS point), when (time
   range, `time_source`, `time_confidence`) and on which device. This is
   photo and recording provenance, aimed at personal media.
3. **External source identity**: `(source_namespace, external_id) → note_id`
   with a `sha256` content digest and an import-run journal, giving replay-safe
   upsert of externally managed notes (MCP tool `upsert_external_notes`).

Does an AI-revised note keep the original? **Yes.** Original and revision are
separate rows (`note_original` vs `note_revised_current`), with `note_revision`
holding the chain (`parent_revision_id`, `model`, `rationale`, `summary`).
Caveats: the "immutable" original is editable (with a snapshot capped at 50
versions), and search, embedding and linking all prefer the revised text. The
default revision mode is `Standard`: "Operates ONLY on the note's own content —
no external context injection (default)" (`crates/matric-core/src/models.rs:3963–3966`);
`Light` is "formatting and structure only, no invented details"; `Contextual`
re-revises "with cross-references from related notes. Opt-in only."; `None` is
"store original as-is".

What provenance does **not** record: who asserted the content and with what
authority, what evidence supports it, or whether anyone checked it.

---

## 7. Automated processing

Trigger: creating or updating a note calls `queue_nlp_pipeline`
(`crates/matric-api/src/main.rs:983`; doc comment: "This should be called after:
Creating a new note; Updating note content"). Comment at `main.rs:1096–1099`:
"Pipeline: AiRevision → ConceptTagging → RelatedConceptInference → Embedding →
Linking", with `TitleGeneration`, `ReferenceExtraction`, `MetadataExtraction`,
`DocumentTypeInference` queued in parallel as phase 1. A caller can pass an
explicit `pipeline` list; an empty list means "skip all AI processing (store
only)".

| Job kind | What it does | Needs |
|---|---|---|
| `ai_revision`, `ai_revision_contextual` | Rewrite the note per document-type prompt; store revision | Generation model (default `qwen3.5:9b`, `defaults.rs:132`) |
| `title_generation` | Title from content | Generation model |
| `concept_tagging` | Extract concepts, resolve or create SKOS concepts, tag note | GLiNER, then fast/standard generation model |
| `related_concept_inference` | Infer `related` edges between concepts | Generation model |
| `reference_extraction`, `metadata_extraction`, `document_type_inference` | Extract references, metadata, classify into 131 types | Generation model / rules |
| `embedding`, `embed_for_set`, `re_embed_all`, `refresh_embedding_set`, `build_set_index`, `analyze_embedding` | Chunk, embed, maintain indexes | Embedding model |
| `linking`, `context_update` | Wiki + semantic links | Embeddings |
| `graph_maintenance` | SNN, PFNET, communities | None |
| `extraction`, `attachment_*`, audio, keyframe, view and sprite jobs | Text out of PDFs, office files, email, images, audio, video, 3D | Vision model, Whisper, pyannote, Open3D |
| `purge_note` | Hard-delete a soft-deleted note | None |

Failure handling: `max_retries` default 3 (initial_schema:290).
`migrations/20260719050000_job_retry_lifecycle.sql` adds delayed retry
(`next_attempt_at`), a failure taxonomy (`'transient','rate_limited','timeout','stale_worker','permanent','policy_denied','cancelled','poison'`)
and a `job_attempt` table with outcomes `'running','completed','retry_scheduled','terminal_failed','stale_reaped'`.
Jobs are de-duplicated per note and type (`queue_deduplicated_with_initiator`).
A failed enrichment leaves the note stored and lexically searchable. The queue
is a plain Postgres table — a pattern, not a dependency.

---

## 8. Access and tenancy

- **Authentication**: API keys and OAuth2 with PKCE; a separate "hosted-auth"
  build verifies external OIDC tokens (`docs/content/authentication.md`,
  opening section). Scopes are coarse: `read`, `write`, `admin`.
- **Memories**: `docs/content/multi-memory.md`: "Each memory operates as a
  separate PostgreSQL schema with its own notes, tags, collections, embeddings,
  links, and templates", selected per request by the `X-Fortemi-Memory` header;
  14 shared tables and 41 per-memory tables; federated search across memories.
- **Tenants**: `tenant_registry` plus forced row-level security on every listed
  table: `CREATE POLICY tenant_isolation … USING (tenant_id = (current_setting('app.current_tenant'))::uuid)`
  (`20260824010000_…sql:365–368`). The default tenant is seeded as "Local
  personal server".
- **Per-actor permissions**: per-note `visibility` and `note_share_grant`
  (read/write/admin, expiry, revocation). There is no per-agent rule of the form
  "this actor may declare this kind of thing"; `actor` in logs is free text.

---

## 9. Operations, licence, maturity, MCP surface

### 9.1 What self-hosting needs

`docs/deployment/managed-postgres-compatibility.md`: "PostgreSQL 18 is a hard
requirement. PostgreSQL 17 is not supported and is not qualified." (migrations
default ids to the built-in `uuidv7()`; "`matric-api` refuses to run migrations
when `server_version_num < 180000`"). Extensions: `vector`, `pg_trgm`, `unaccent`
required; `postgis` "Required, created **before** migrations"; `pg_bigm`
optional. The page names "Amazon RDS, Aurora, CloudNativePG". **Neon is not
mentioned**, and whether Neon meets these requirements was not checked.

Services: one container holding PostgreSQL, Redis, the API and the MCP server;
optional Whisper, pyannote, GLiNER and Open3D sidecars; Ollama on the host.
README resource table: "Default bundle total ~10 GB" with the generation model
loaded, "Minimal profile total ~2 GB". A Helm chart runs API, worker and MCP
server separately "on external PostgreSQL and Redis".

Consequence for Vercel + Neon: the API and worker are long-running processes
and need Redis; **they cannot run on Vercel functions**. Adoption means a
container host, a Redis, a second database (or about 55 foreign tables with
their own migration chain and forced row-level security in the existing one),
and a model endpoint.

### 9.2 Licence, quoted exactly

`BSL-LICENSE`, parameters block:

> Licensor: Joseph Magly
>
> Licensed Work: Fortémi (the "Licensed Work") Copyright (C) 2026 Joseph Magly
>
> Additional Use Grant: You may use the Licensed Work without a separate
> commercial license solely as a single-user workstation tool — that is, run by
> and for one operator on that operator's own local machine (a localhost or
> single-workstation deployment), including for that operator's own commercial
> work — and for development and testing of applications that are built on, or
> integrate with, the Licensed Work.
>
> Deploying the Licensed Work as a multi-user, networked, hosted, or otherwise
> shared server, or making its functionality available to other users or over a
> network, requires a commercial license from the Licensor.
>
> Change Date: February 16, 2030
>
> Change License: GNU Affero General Public License, version 3.0 (AGPL-3.0), as
> set out in the LICENSE.txt file.

And from the licence body: "The Business Source License (this document, or the
“License”) is not an Open Source license." `Cargo.toml:16`: `license = "BUSL-1.1"`.
`README.md:1091`: "**Server deployments require a commercial license.**"

Two cautions. First, `docs/content/licensing.md` is looser in tone than the
licence text ("Small teams, students, researchers, open-source folks — you're
welcome here"; "your home server"); the licence file governs. Second, the BSL
also covers "derivative works": copying its migration SQL into another product
carries the licence with it. Ideas and public standards are free; its code is
not. (A reading of the text, not legal advice.)

### 9.3 Maturity

- Age: first migration dated 2026-01-02; copyright 2026. Under one year old.
- Cadence: `CHANGELOG.md` has 95 release headings; latest `[2026.11.3] - 2026-11-29`.
- Tests: about 5,071 test attributes across `crates/`, plus release-process
  verifiers in `tests/`.
- Documentation lags code: 187 migration files against "107" and "106" in the
  README; "44 MCP tools" against 45 names in `core-tools.js` by my count.
- Single licensor; primary hosting on a private Gitea, GitHub as mirror;
  heavily agent-assisted development (`AGENTS.md` is "Generated by AIWG").
- Fast schema churn (tenancy and forced RLS in August, vector index rework in
  October).

### 9.4 MCP surface

`mcp-server/constants/core-tools.js`: note CRUD including `upsert_external_notes`; `capture_knowledge`, `search`, `record_provenance`; `manage_tags`, `manage_concepts`, `manage_collection`, `manage_embeddings`, `manage_archives`; `explore_graph`, `get_related_notes`; `select_memory`; `manage_jobs`; `manage_inference`; health and purge tools. A full mode exposes about 205 tools.

---

## 10. Philosophical assumptions

- **Knowledge is a note.** Someone writes it; the machine revises, titles,
  types, tags, embeds and links it ("Ingest → Extract → Embed → Link → Store").
- **Enrichment is trusted by default.** Retrieval runs on revised text; a
  model-created concept is approved after three uses; similarity above 0.7
  becomes a link. No review step sits between machine output and searchable
  state.
- **Truth status is absent.** Searching `docs/content/` and the README for
  "supersed", "contested", "evidence grade", "authoritative" found only
  infrastructure uses. The one relevant passage, `docs/content/workflows.md:268–292`,
  separates "exploratory, unvalidated" from "Reviewed and validated information"
  by putting tags `unvalidated` and `validated` on notes and building two
  embedding sets. Validation is a tag anyone can apply; nothing records who
  validated, against what, or when it lapsed.
- **Confidence means extraction confidence**, not support: a constant 0.8 on a
  tag, GPS accuracy on a location.
- **No decision, rule or authority.** No type for a decision, standard or
  principle, nor for who may declare one. `actor` is free text.
- **Raw versus synthesized** is drawn well for one note (original, machine
  revision, chain, model name) but not across notes.
- **Similarity stands in for relation.** The graph says "near", never
  "supports", "contradicts" or "replaces".

---

## 11. Fit against the designer's distinctions

His distinctions: a happening, its record, and a projection of records; shared
information versus verified knowledge versus authoritative organisational
state; an act versus its basis.

| His concept | Fortémi's nearest thing | Gap |
|---|---|---|
| Happening | `provenance_activity` (an AI job ran), capture time/place of a photo | Only machine processing and media capture are happenings. An agent's act in the organisation is not modelled. |
| Record | `note_original`, `note_revision`, `activity_log` | Records are mutable or capped (50 versions). No append-only guarantee. |
| Projection | `note_revised_current`, embeddings, links, communities | Good match: these are derived and rebuildable. But they are not marked as projections; revised text is treated as the note. |
| Shared information | A note | Match. |
| Verified knowledge | A tag named `validated` | Missing: no evidence grade, no verifier, no method, no expiry. |
| Authoritative state | Nothing | Missing: no decision, no supersession, no "who may declare". |
| Act versus basis | `provenance_edge` (`wasDerivedFrom`, `used`) on revisions | Partial: basis of a rewrite, not basis of a decision. |

**Would replace:** nothing in full; at most a search layer over `knowledge/` and
`GLOSSARY.md` as a concept scheme.

**Would duplicate:** a second database and a second system of record. His
decisions table and append-only ledgers have no home in its schema; they would
be flattened into tagged notes, or kept in his database and mirrored. Its job
queue, tenancy, auth and audit duplicate what his platform must own anyway.

**Lacks:** evidence grades; supersession of decisions (`replaced_by_id` exists
only for vocabulary concepts); typed relations between pieces of knowledge
(supports, contradicts, supersedes); per-actor authority; approval by a named
actor; append-only guarantees.

### Ideas adoptable inside the existing Postgres, with mechanism

**A. SKOS-shaped vocabulary (replaces GLOSSARY.md as source; the Markdown file
becomes a projection).** Five tables:

- `concept_scheme(id, notation UNIQUE, title, description, owner_actor, is_system)`.
- `concept(id, scheme_id FK, notation, status CHECK IN ('candidate','approved','deprecated','obsolete'), approved_by, approved_at, deprecated_at, deprecation_reason, replaced_by_id FK concept, UNIQUE(scheme_id, notation))`.
- `concept_label(concept_id FK, label_type CHECK IN ('pref','alt','hidden'), lang, value, UNIQUE(concept_id,label_type,lang,value))`
  plus `CREATE UNIQUE INDEX … ON concept_label(concept_id, lang) WHERE label_type='pref'`
  — one preferred term per language; alternates and "do not use" synonyms are
  `alt` and `hidden` labels, which is exactly what a glossary's "also called"
  and "not to be confused with" lines are.
- `concept_note(concept_id, note_type CHECK IN ('definition','scope_note','example','history_note','change_note'), value, author, source)`.
- `concept_relation(subject_id, object_id, relation CHECK IN ('broader','related'), created_by, UNIQUE(subject_id,object_id,relation), CHECK(subject_id<>object_id))`.
  Store `broader` only and derive `narrower` in a view; Fortémi stores both and
  needs a trigger to keep them in step.

Change from Fortémi: **promotion by a named actor, not by usage count**
(`approved_by NOT NULL` when `status='approved'`). Keep its anti-pattern checks
as a view, not as triggers: orphan (no relations), missing preferred label,
deprecated without `replaced_by_id`, cycle in `broader`.

**B. Lexical + vector retrieval fused by reciprocal rank, in one SQL statement.**
One table `knowledge_chunk(id, source_kind, source_id, source_rev, chunk_index, text, tsv tsvector GENERATED ALWAYS AS (setweight(to_tsvector('simple', coalesce(title,'')),'A') || setweight(to_tsvector('english', text),'C')) STORED, embedding vector(N), embedding_model, content_hash, UNIQUE(source_kind, source_id, chunk_index, embedding_model))`
with a GIN index on `tsv` and an HNSW index on `embedding vector_cosine_ops`.
Query shape:

```
WITH lex AS (SELECT id, row_number() OVER (ORDER BY ts_rank(tsv, q, 32) DESC) r
             FROM knowledge_chunk, websearch_to_tsquery('english', $1) q
             WHERE tsv @@ q AND <strict filters> LIMIT 50),
     vec AS (SELECT id, row_number() OVER (ORDER BY embedding <=> $2) r
             FROM knowledge_chunk
             WHERE <strict filters> AND 1 - (embedding <=> $2) >= $3
             ORDER BY embedding <=> $2 LIMIT 50)
SELECT id, sum(1.0 / (20 + r)) AS score
FROM (SELECT * FROM lex UNION ALL SELECT * FROM vec) u
GROUP BY id ORDER BY score DESC LIMIT $4;
```

Starting parameters: k = 20 for a small corpus (the paper's default is 60); a
similarity floor near 0.3 when the lexical list is non-empty and near 0.55 when
it is empty; fetch three times the page size, then keep one hit per source.
Lexical search needs no extension and no model, so it can ship first. The
embedding model must be a hosted API, since there is no GPU.

**C. Strict filters before ranking.** A junction
`knowledge_concept(source_kind, source_id, concept_id, assigned_by, assigned_kind CHECK IN ('person','agent','rule','import'), confidence)`
and a filter contract of three lists — required (all), any (at least one),
excluded (none) — plus required/excluded scheme. Implement as
`EXISTS`/`NOT EXISTS` in the WHERE clause of both CTEs above. For him the most
valuable strict filter is not a tag but **status**: "only decisions in force",
"only findings at evidence grade ≥ X".

**D. Original beside machine output, with activity provenance.** Two columns on
any machine-written row — `generated_by_activity_id` and nothing else — and one
table `activity(id, kind, actor_id, model_name, started_at, ended_at, input_refs JSONB, params JSONB)`
plus `derivation(output_kind, output_id, relation CHECK IN ('wasDerivedFrom','used','wasInformedBy'), source_kind, source_id, source_rev)`.
The rule to take: a machine never overwrites what an actor wrote; it writes a
sibling row that points back. The rule to add, which Fortémi lacks: retrieval
states which of the two it matched.

**E. Source-addressed idempotent import** for the Markdown repository:
`source_identity(namespace, external_id, target_kind, target_id, content_digest, import_run_id, UNIQUE(namespace, external_id))`,
with `external_id` = file path plus heading anchor and `content_digest` =
`sha256` of the content. Re-indexing touches only changed files; Markdown stays
the system of record.

**F. A Postgres job table with a failure taxonomy**: `status`,
`next_attempt_at`, `failure_class` (transient, rate_limited, timeout, permanent,
poison), `max_retries`, a per-attempt table, and de-duplication on
`(target, job_type)` while pending; driven by a scheduled function, not a
resident worker.

Not worth borrowing now: similarity auto-links, community detection, MMR,
per-memory schemas, PMEST facets, document types, media extraction.

---

## 12. Recommendation and what would change it

**Ignore as a component; borrow ideas A–F**, built from the public standards
(SKOS, W3C PROV, the RRF paper) rather than from its SQL. Reasons by weight:

1. Licence: the free grant is single-user and local-machine; his use is hosted
   and networked for a fleet of agents.
2. Architecture: resident services, Redis, PostgreSQL 18 with PostGIS; a second
   system of record beside his decisions table and ledgers.
3. Semantics: it models notes and similarity; his question concerns verified
   knowledge and authoritative state, which it does not model.
4. Size: one owner, about fourteen agents, Markdown files and ledger rows —
   `tsvector` plus one pgvector column covers the retrieval need.
5. Risk: under a year old, single vendor, fast schema churn.

Evidence that would change this: a need to ingest large volumes of audio,
video, scanned PDFs or email (its extraction pipeline is the expensive part to
rebuild); a commercial licence on acceptable terms together with a decision to
run a container host anyway; a measured recall failure of the in-database
design on a fixed question set; or the knowledge store turning out to be a
single-operator memory on one machine, which is what the free grant fits.

---

## 13. What was not found or not read

Read: README, both licence files, eight migrations in full or outline, the
hybrid-search and fusion modules, the pipeline entry point and three job
handlers, the core MCP tool list, and four documentation pages.

Not read: 179 of the 187 migrations beyond file names (templates, collection hierarchy, document types and archive registry bodies among them); `docs/content/architecture.md`, the ADRs and `docs/research/`; `mcp-server/tools.js` bodies; the AI revision handler and its prompts; the HNSW-heuristic linking and SNN/PFNET/Louvain code; `memory_search.rs`, `entity_vectors.rs`, `colbert.rs`, `mmr.rs`, chunking and de-duplication code; `matric-crypto`, `matric-inference`, chat, attachments and media adapters; the Helm chart; `CLAUDE.md` beyond headings, `AIWG.md`, `.aiwg/`; test bodies.

Not established:

- Whether a tri-modal (lexical + vector + graph) fusion path exists elsewhere;
  the default hybrid path fuses two lists only.
- Whether the adaptive RRF/weights, relative-score fusion and ColBERT modules
  are wired into any endpoint; no call site was found by grep.
- How Matryoshka (shortened) embeddings and "two-stage retrieval" are
  implemented; only the claim in the README and `halfvec(1024)` casts were seen.
- The exact scope model beyond read/write/admin, and whether an API key can be
  bound to a single memory.
- Whether Neon currently offers PostgreSQL 18 with `vector`, `postgis`,
  `pg_trgm` and `unaccent`; no outside source was consulted.
- Commit count and contributor count (shallow clone).
- Commercial licence price or terms.
- Thai-language handling; not mentioned in what was read.
