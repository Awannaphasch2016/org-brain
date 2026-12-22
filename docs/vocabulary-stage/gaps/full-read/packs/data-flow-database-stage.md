# Source pack: Data flow (database stage)

22 ideas reported by the full read that the merged gap list did not hold. Each line: the idea, the source's words, the place. A mark after the place says whether the quote was found there by a script: ok, ok-elsewhere (in the file, not at that line), or unchecked.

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
