# Source pack: Data flow (database stage)

48 ideas reported by the full read that the merged gap list did not hold. Each line: the idea, the source's words, the place. A mark after the place says whether the quote was found there by a script: ok, ok-elsewhere (in the file, not at that line), or unchecked.

## From T1-02-karant

- One number is computed once per read and only displayed in several places; drawn sizes are displays too | "ONE number computed once per read and merely DISPLAYED in three places" | WG/lens.md:144 [ok]

## From T1-03-karant

- Where nothing pushes, every read validates and owns the changes between states | "detection latency equals time-to-next-read" | docs/adr/0004-read-path-custodian.md:18 [ok]
- A derivation has no catch-all row; an unmatched shape is reported as the derivation's gap | "`UNCLASSIFIED` names the *ladder's* failure rather than the issue's" | docs/agents/issue-labels.md:134 [ok]

## From T1-06-karant

- A sequence number is not commit order | "BIGSERIAL IS NOT LANDING ORDER" | G:466 [ok]
- A record stores names with a version pin, never locations | "store NAMES never ADDRESSES (URN not URL)" | G:476 [ok]

## From T1-07-karant

- An index holds only addresses, ordered by the questions an audit asks; a trace not listed is a finding | "This file holds NO content of its own" | race-index-2026-0831.md:5 [ok]

## From T1-15-ss-automation

- One file per entry, addressed by kind, date and title | "`.claude/journals/{category}/{YYYY-MM-DD}-{slug}.md`" | journal.md:69 [ok]
- One index file lists every entry, newest first | "- [{date}] [{category}] [{title}]({category}/{filename}.md)" | journal.md:650, 658 [ok]
- Header fields, architecture kind: title, category, date, plus a status that starts open and a list of the formal decision records it led to | "status: exploring / related_adrs: [] / tags: []" | journal.md:256-263 [ok]
- Body, architecture kind: Context, Options Considered (pros, cons, trade-offs), Decision (what and why), Consequences (positive, negative, risks), Next Steps | "Create ADR if decision is significant" | journal.md:267-326 [ok]
- Header fields, error kind | "resolved: yes / severity: high" | journal.md:338-346 [ok]
- Body, error kind: Symptoms, Investigation (numbered hypotheses, each with test, result, evidence), Root Cause, Solution with Verification, Prevention | "**Why didn't we catch this earlier?**" | journal.md:350-420, 391 [ok]
- Header fields, pattern kind: where it applies and how far it is trusted | "applies_to: [backend, frontend, infrastructure, testing, deployment] / confidence: proven" | journal.md:436-443 [ok]
- Header fields, meta kind | "impact: high" | journal.md:539-546 [ok]
- A second entry with the same kind, date and title is not overwritten; the writer is given three choices | "Entry already exists" | journal.md:792-802 [ok]

## From T1-19-ss-automation

- Moving one's statuses into an outside tool loses some: blocked becomes a comment, and proposed and deferred become one value | "| blocked" | evolution/2026-01-21-task-manager-linear-backend.md:50 [unchecked]
- Collecting and using are two separate phases; the user's request never reaches the outside source | "API does NOT call Yahoo Finance or OnPrime during user request!" | explanations/data-pipelines-overview.md:338 [ok]
- Missing data stops the work; nothing is fetched in its place | "This is **intentional** (Aurora-First principle) - no fallback to live APIs." | explanations/precompute-data-sources.md:538 [ok]
- The untouched original is kept beside the working store | "Preserve original API responses (data lineage)" | explanations/data-pipelines-overview.md:249 [ok]
- Each kind of data has a stated age and refresh rhythm in one table | "| Data Type" | explanations/precompute-data-sources.md:420 [ok]
- One failed part does not stop the others | "One ticker failure doesn't block others" | explanations/precompute-workflow-explained.md:724 [ok]

## From T1-21-ss-automation

- Copies kept in several layers go stale together unless invalidated together | "Multiple caches can diverge (requires coordination)" / "staleness increases with layers" | what-if/2025-12-26-relationship-analysis-caching-vs-cdn.md:189, :337 [ok-elsewhere]

## From T1-26-agent-kernel-mcp

- When the present state is unknown, a change is written to be right from any state | "**Pattern:** When database state is unknown or partially migrated, use reconciliation migrations." | skills/database-migration:86 [unchecked]
- An operation that is safe to repeat can also silently do nothing, so the result is checked after | "MySQL's idempotent operations can silently skip changes:" | skills/database-migration:159 [unchecked]

## From T2-32-karant

- Each shared store has exactly one writer, so no locks are needed | "Nobody writes the other's file, so there are no locks and no half-written JSON reads." | docs/record/agent-ui-recon-2026-0920.md:166 [ok]

## From T2-33-karant

- A sequence number drawn before commit is not landing order; a reader tailing it can skip a row for good. | "it cannot distinguish rolled-back from in-flight from lost" | docs/record/infra-toolbox-recon-2026-0912.md:22 [ok]
- One calculation must not mix a stored copy with a live recomputation. | "derive every compensation from one source of truth" | docs/record/hft-issue7-sellable-analysis-2026-0907.md:230 [ok]

## From T2-36-ss-automation

- In a chain of steps each step's output replaces what came before. A value that must survive is read from its origin by name, not relayed through the steps between. | "**Use explicit node references** like `$('NodeName').item.json.path` instead of `$json.path` when data must survive intermediate HTTP nodes." | .claude/bug-hunts/2026-02-05-google-sheet-untitled-spreadsheet.md:132 [ok]

## From T2-38-ss-automation

- When the present state is unknown, a change is written as "bring to the wanted state from whatever is there", not as a step that assumes its start | "transition from **any intermediate state** to the desired schema without destructive operations" | .claude/skills/database-migration/RECONCILIATION-MIGRATIONS.md:5 [ok]
- The meaning of a column is stored on the column, can be queried, and a query lists the columns that have none | "Self-documenting database (no separate docs needed)" | .claude/skills/database-migration/SKILL.md:265 (the query: same file :245-250) [ok]
- Existing values are moved before a column's type is narrowed | "Always migrate DATA before changing column TYPE." | .claude/skills/database-migration/MYSQL-GOTCHAS.md:125 [ok]

## From T2-39-ss-automation

- Each column states what sets it and when it is set, in one matrix | "Where each column gets its value:" | .claude/skills/langfuse-observability/SCHEMA.md:180 [ok]
- What a child record does not take from its parent is listed, not left to be guessed | "What Does NOT Propagate" | .claude/skills/langfuse-observability/SCHEMA.md:118 [ok]

## From T2-41-ss-automation

- When the present state is unknown, write the change so it works from any state; a broken change is marked, not deleted | "- **OBSOLETE_**: Mark failed migrations (don't delete - preserve history)" | .claude/validations/2025-12-30-migration-file-prefix-convention.md:43 [ok]

## From T2-42-ss-automation

- A schema change states the wanted end state with repeatable operations, so it is safe from any starting state. | "A migration should be safe to run against any intermediate state of the database and produce the desired final state." | docs/DATABASE_MIGRATIONS.md:42 [ok]
- A committed migration file is never edited; a mistake is undone by restoring the file and adding a new one. | "Once a migration file is committed to version control, it is immutable. Never edit it - create a new migration instead." | docs/DATABASE_MIGRATIONS.md:767 [ok]
- A rename without a break runs in three phases: add the new and write both, copy in chunks, drop the old. (Bears on the rename milestones.) | "### Pattern 4: Expand → Migrate → Contract … Old code keeps working during migration" | docs/DATABASE_MIGRATIONS.md:534 [ok-elsewhere]
- Schema changes and data changes are separate migrations; a long backfill runs in chunks with a checkpoint so it can resume. | "**No Data in Schema Migrations**: Separate schema changes from data backfills" | docs/DATABASE_MIGRATIONS.md:38 [ok]
- Keeping or not keeping a history of applied changes each has a named cost: no history means no audit, and a history table can fall out of step with the real schema. | "❌ Can get out of sync with reality" | docs/DATABASE_MIGRATIONS.md:626 [ok]
- The meaning of a column is kept in the database itself and can be queried there; a build check fails when a date column has none. | "Prevent semantic misinterpretation by embedding documentation IN the database schema" | docs/DATABASE_SCHEMA_DOCUMENTATION.md:4 [ok]

## From T2-43-ss-automation

- The store is changed before the code that depends on the change | "Schema changes require migration FIRST, code changes SECOND." | docs/SCHEMA_VALIDATION_IMPLEMENTATION.md:89 [ok]
- Receiving the same message twice leaves the same state | "This is expected behavior (idempotency working)" | docs/FUND_DATA_SYNC_DEPLOYMENT.md:640 [ok]
- A message that keeps failing is set aside in a named place after a fixed number of tries, then fixed and replayed; the rest of the batch goes on | "Continue processing remaining messages even if one fails" | docs/FUND_DATA_SYNC_DEPLOYMENT.md:133 (replay :562-574) [ok]

## From T2-44-ss-automation

- Incoming data replaces stored data only by a declared rule (better, not merely newer); an empty answer never overwrites | "Only overwrite if new data is demonstrably better (non-empty AND larger/fresher)." | docs/frontend/UI_PRINCIPLES.md:170 [ok]
- A store can promise that it only grows, and the promise is tested | "Some data structures should only grow or stay the same, never shrink." | docs/frontend/UI_PRINCIPLES.md:235 [ok]

## From T2-45-ss-automation

- Derived data is stored beside raw data, each derived item naming the exact raw item and the version of the logic that made it, so it can be made again when the logic changes. | "'source_raw_data_key': 'raw/yfinance/...',  # Full S3 key to source / 'computation_version': '1.0',  # Version of computation logic" | docs/tmp/S3_DATA_LAKE_PHASE2_PLAN.md:60-68 [ok]
- Each computation makes a new unchangeable version; nothing is overwritten. | "**Versioning**: Each computation creates new version (immutable)" | docs/tmp/S3_DATA_LAKE_PHASE2_PLAN.md:30 [ok]
- A cache is two tiers (fast and local, slow and shared); a hit in the slow tier refills the fast one; every item carries its own expiry time. | "Implemented a two-tier caching system" ; "TTL stored in S3 metadata (not filename)" | docs/tmp/S3_CACHE_IMPLEMENTATION_REPORT.md:44, 747 [unchecked]
