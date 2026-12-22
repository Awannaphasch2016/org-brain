# R3 — ss-automation: skills, principles and operationalised knowledge

Repository: /home/user/awannaphasch2016/ss-automation (read-only; nothing modified, no repository code run).
All paths below are relative to that root. Time-boxed (~12 min): see "What I did not read" at the end.

## 0. Headline findings

1. The principle -> skill idea is stated explicitly, as Principle #35 "Principle Instantiation Discipline" (.claude/CLAUDE.md:400-419): "Abstract Principle → GAP → Domain-Specific Check" and "**Skill Crystallization**: When instantiation patterns stabilize → crystallize into domain skill → automatic loading." So the owner's "absorb" idea has a real textual origin here.
2. The one worked example of the full chain (P1/P2/P20/P25 -> N1..N16 n8n rules -> n8n-workflow-development skill, with an `instantiates:` field per rule) lives in .claude/kernel/principles.yaml:413-532. But the skill and the six n8n principle files it points to were DELETED in commit c8ea379 (2026-02-06, "Remove n8n"). CLAUDE.md:419, principles/index.md:141-146 and principles.yaml:421-422 still point at them. The best evidence of the pipeline is a dangling reference.
3. The three skills I was asked to trace (database-migration, research, testing-workflow) are NOT products of this repository. They describe Aurora MySQL, Lambda, LINE bot, Telegram API, ticker data. This repository's own CLAUDE.md says "Project Type: Python script automation (no CLI, no database)" (CLAUDE.md:23) and marks principles #3, #5, #14 "No (no DB)" (CLAUDE.md:447-458). They were imported wholesale in commit c88b05e (2026-01-22) and touched once more by a bulk frontmatter commit a3c6424 (2026-02-02). Their lived history is in a different (earlier, stock-report) project.
4. The structured metadata (domain, tuple_binding, local_check, entities, relations) was added to 31 skills in ONE commit (a3c6424, "Add Protocol compliance to all skills") — it is retrofitted labelling, not the residue of a derivation. No code I found reads `local_check`.
5. Skill Builder is purely structural; it never mentions principles.
6. There is no `skill.yaml` in database-migration. Metadata is YAML frontmatter inside SKILL.md. Only dslp-core/ and domain-web-animation/ have skill.yaml; sameness-testing has _manifest.yml.

## 1. The principle list, classified

Source: .claude/CLAUDE.md:40-419 (Tier-0 full text), :441-479 (reference table), .claude/principles/*.md (clusters).
Legend: W = claim about how the world works; R = rule for reasoning; C = rule of conduct (what to do/build); E = about evidence/verification; A = architecture description of the agent system itself (not a principle in the normal sense).

| # | Name | One line | Class | Where the text lives |
|---|------|----------|-------|----------------------|
| 0 | Linear Task Management | Track multi-step work in Linear for team visibility | C | CLAUDE.md:44-79 |
| 1 | Defensive Programming | "Fail fast and visibly"; validate config at startup; no silent fallbacks | C (rests on W: silent failures hide bugs) | CLAUDE.md:81-82 |
| 2 | Progressive Evidence Strengthening | "Execution completion ≠ Operational success"; 4 evidence layers | E | CLAUDE.md:84-91 |
| 3 | Database-First Data | DB is source of truth | C | stub only, data-principles.md:36-40 (N/A) |
| 4 | Type System Integration Research | Research type compatibility before integrating systems | R/C | integration-principles.md:11-47 |
| 5 | Database Migrations Immutability | Never edit committed migrations | C | stub only, data-principles.md:44-48 (N/A) |
| 6 | Deployment Monitoring | Use waiters not sleep; exit code is weakest evidence | C/E | deployment-principles.md:11-19 |
| 7 | Loud Mock Pattern | Mocks centralised, logged, gated | C | integration-principles.md:51-71 |
| 8 | Error Handling Duality | Utilities raise; pipelines collect | C | integration-principles.md:75-103 |
| 9 | Feedback Loop Awareness | Identify loop type (retry/initial-sensitive/branch/synchronize/meta); switch after 2 failures | R (metacognitive) | meta-principles.md:11-39 |
| 10 | Testing Anti-Patterns | Test outcomes not execution; sabotage the code to prove the test | E/C | testing-principles.md:11-25 |
| 11 | Artifact Promotion | Build once, promote same image | C | deployment-principles.md:23-29 |
| 12 | OWL Relationship Analysis | Compare concepts by part-whole/complement/substitution/composition | R | meta-principles.md:43-67 |
| 13 | Secret Management | Centralise secrets, validate at startup | C | configuration-principles.md:11-51 |
| 14 | Database Resource Naming | Centralise table names | C | stub, data-principles.md:52-56 (N/A) |
| 15 | Infrastructure-Application Contract | Code, infra and config must match; deploy migration first | C (with W: mismatch fails silently later) | deployment-principles.md:33-43 |
| 16 | Timezone Discipline | One explicit timezone everywhere | C | data-principles.md:11-32 |
| 17 | Shared Virtual Environment | Share venv across related repos | C | meta-principles.md:71-81 (N/A) |
| 18 | Logging Discipline | Log as narrative; log at boundaries | C/E ("Logs are Layer 3 evidence") | CLAUDE.md:93-100 |
| 19 | Cross-Boundary Contract Testing | Test transitions between phase/service/data/time boundaries | E/C | testing-principles.md:29-58 |
| 20 | Execution Boundary Discipline | "Reading code ≠ Verifying code works" | E/R | CLAUDE.md:102-110 |
| 21 | Deployment Blocker Resolution | Heuristic for bypass vs fix-first | R (decision rule) | deployment-principles.md:65-75 |
| 22 | LLM Observability | Trace LLM calls | C | stub, integration-principles.md:107-111 (N/A) |
| 23 | Configuration Variation Axis | Pick config mechanism by what varies | R/C | CLAUDE.md:112-119 |
| 24 | External Service Credential Isolation | Per-service/env credentials; API 200 ≠ data written | C/E | configuration-principles.md:55-84 |
| 25 | Universal Property Verification | Universal claims need enumeration; report "X of Y verified" | E/R | CLAUDE.md:121-138 |
| 26 | Thinking Tuple Protocol | Every reasoning episode = (Constraints, Invariant, Aspects, Strategy, Check) | R + A | CLAUDE.md:140-164 |
| 27 | Commands as Strategy Modes | Commands are modes filling tuple slots | A | CLAUDE.md:166-242 |
| 28 | DSLP Framework Integration | L0 intent -> L4 artifacts through domain DSLs | A | CLAUDE.md:244-258 |
| 29 | Unified Ontological Framework | 11 primitives; every component declares {domain, entities, relations, properties, constraints, tuple_binding} | A | CLAUDE.md:260-277 |
| 30 | Semantic Inheritance | Templates/slots/voice directives | A | CLAUDE.md:279-293 |
| 31 | Execution Modes | Chat vs Kernel, explicit switch | A/C | CLAUDE.md:295-357 |
| 32 | Cognitive Architecture | /run, /step, backend layers | A | CLAUDE.md:359-378 |
| 33 | Consciousness Architecture | Self/Memory/Working-memory/Cognition layers | A (W-flavoured analogy) | CLAUDE.md:380-398 |
| 34 | Occam's Razor Implementation | Start minimal; escalate one mechanism per observed failure | R | mcp-adoption-principles.md:1-100 |
| 35 | Principle Instantiation Discipline | Instantiate abstract principles into domain checks before acting; crystallise into skills | R (meta) | CLAUDE.md:400-419; kernel/principles.yaml:246-292 |

Observations on the list itself:
- Mixed categories under one word. ~8 of the 36 (26-33) are descriptions of the agent system's own architecture, not principles an agent can obey or violate. Only ~6 are evidence rules (2, 10, 19, 20, 25, part of 6/18/24) and those are the ones that actually recur inside skills.
- Number collisions: #28 is "DSLP Framework Integration" in CLAUDE.md:244 but "Semantic Scope Disambiguation" in meta-principles.md:85; #31 is "Execution Modes" in CLAUDE.md:295 but "Platform Integration Discipline" (31a-d) in integration-principles.md:138. Counts disagree too: CLAUDE.md:42 "These 16 principles", principles/README.md:17 "8 principles", helpers/principle-loader.mjs lists core = [1,2,18,20,23,25,26,27,28,29,30,31,32].
- A separate axiom layer exists: .claude/kernel/axioms.yaml (A1-A8) with principles.yaml deriving only P1, P2, P20, P25, P35 from them (principles.yaml:54, 97, 154, 197, 246). The other ~30 principles have no derivation.
- "World-claims" are almost never stated as such. They hide as the "why" inside conduct rules (e.g. "Silent failures hide bugs", "MagicMock defaults are truthy", "CREATE TABLE IF NOT EXISTS skips if table exists with different schema"). The most valuable content in the skills is exactly these domain facts, and nothing marks them as facts that can go stale.

## 2. Three skills in depth

### 2a. database-migration (.claude/skills/database-migration/)
Files: SKILL.md (707 lines), RECONCILIATION-MIGRATIONS.md (572), MYSQL-GOTCHAS.md (610), scripts/verify_schema.py (326).

Metadata (SKILL.md:1-27, every field):
- name: database-migration
- description: "Database schema migration patterns for Aurora MySQL including reconciliation migrations, idempotent operations, and MySQL-specific gotchas."
- domain: database_schema
- tuple_binding: {slot: Aspects, effect: methodology}
- local_check: "Migration executed successfully, schema verified matches expected state, idempotent operations used for unknown state, column comments added for semantic clarity, migration immutability preserved"
- entities: migration_file, database_schema, table, column, index, constraint, database_state
- relations: migration_modifies_schema, table_has_columns, column_has_semantic_meaning, migration_is_idempotent, schema_matches_code_expectations, state_requires_reconciliation, comment_clarifies_semantics
No field names a principle number. Provenance line: "**Source**: Extracted from CLAUDE.md database migration principles and real migration failures." (SKILL.md:33).

Applicability: "When to Use" / "DO NOT use this skill for" (SKILL.md:37-49); decision tree (SKILL.md:53-71).

TRACE table:

| Principle (as cited) | Rule/procedure in the skill | How the skill says to verify |
|---|---|---|
| #5 Migrations Immutability — quoted, unnumbered: "Migration files are immutable once committed to version control—never edit them, always create new migrations" (SKILL.md:79-80) | "Principle 1" with DO/DON'T SQL and three explicit exceptions (SKILL.md:77-103); OBSOLETE_ rename rule (SKILL.md:381-382, 402-405) | Nothing checks it. No git hook, no CI rule, no script. local_check merely asserts "migration immutability preserved". |
| #1 Defensive Programming / unknown state (not cited by number) | "Principle 2: Reconciliation Over Sequential" — information_schema existence check + PREPARE/EXECUTE (SKILL.md:107-157); production workflow (SKILL.md:307-362) | Idempotency test pattern: run migration twice, assert column count == 1 (SKILL.md:564-575); dirty-DB integration test (SKILL.md:592-615). These are example tests in prose, not tests in this repo. |
| #2 Progressive Evidence (not cited by number; the body says "Always verify migrations changed what you expected") | "Principle 3: Verify Schema After Migration" (SKILL.md:161-187), with the world-claim "MySQL's idempotent operations can silently skip changes" | DESCRIBE / SHOW INDEX; `scripts/verify_schema.py --table users --expected-columns ...` (SKILL.md:361). This is the only real executable check, and it is the strongest "absorption" in the skill: Layer-4 evidence turned into a command. |
| Semantic clarity (no numbered principle; closest is #16 Timezone) | "Principle 4: Add Column Comments" (SKILL.md:191-273) | A query that finds uncommented date/timestamp columns (SKILL.md:245-250) — a genuinely checkable predicate. |
| Safety (no principle cited) | Review checklist: "No DROP TABLE without backup strategy", "No DELETE without WHERE" (SKILL.md:509-513) | Human checkbox only. |

Lines that came from a real failure:
- SKILL.md:203-207 "**Real Bug Example (2025-12-29):** User queried `WHERE date = '2025-12-29'` expecting 'today's data' ... Root cause: Semantic confusion about what 'date' field represents". Recorded in .claude/bug-hunts/2025-12-29-missing-ticker-data-today.md (lines 1-40: "Status: ✅ Root cause found - NOT A BUG"). NOTE: that bug-hunt does not itself recommend column comments (grep for "comment" finds only a Terraform comment at line 166) — the link from incident to rule exists only in the skill's prose; nothing in the bug-hunt points forward to the skill.
- SKILL.md:273 cites "migration `db/migrations/016_add_semantic_comments.sql`" — a file of the other project; not in this repo (this repo uses alembic/).
- RECONCILIATION-MIGRATIONS.md:458 "Real-World Example: Fixing Broken Migration" (not read in detail).
- docs/DATABASE_MIGRATIONS.md (1094 lines) is the long-form human guide the skill condenses; line 11: "Note (2025-12-30): Examples reference `ticker_info` table (removed in migration 018). Principles remain valid - examples show historical patterns." That is the only staleness marker I saw anywhere, and it is hand-written.

### 2b. research (.claude/skills/research/)
Files: SKILL.md (654), WORKFLOW.md (629), INVESTIGATION-CHECKLIST.md (527).

Metadata (SKILL.md:1-25): name research; description "Systematic investigation and root cause analysis..."; domain: debugging_investigation; tuple_binding {Aspects, methodology}; local_check: "Root cause identified AND hypothesis validated through ground truth (Layer 4 evidence) AND fix verified"; entities: bug, system, hypothesis, evidence, boundary, configuration; relations: bug_occurs_in_system, hypothesis_explains_bug, evidence_supports_hypothesis, boundary_constrains_execution, configuration_affects_behavior, fix_resolves_root_cause. Source line: "Extracted from CLAUDE.md investigation principles and debugging patterns." (SKILL.md:31).

Principles cited by number: #20, #2, #15 (SKILL.md:323-325). Cited by concept: #9 Feedback Loop Awareness (SKILL.md:84-101 "Loop Pattern: Meta-Loop → Initial-Sensitive").

TRACE table:

| Principle | Rule/procedure | Verification |
|---|---|---|
| #9 Feedback loops ("2+ failed retries → Switch from retrying to research", meta-principles.md:30) | Applicability gate "Same bug persists after 2+ fix attempts" (SKILL.md:38), decision tree (SKILL.md:52-80), "Principle 1: Research Before Iteration" quoting CLAUDE.md: "When same bug persists after 2 fix attempts, STOP iterating and START researching." (SKILL.md:107-110) | None mechanical. The trigger depends on the model counting its own attempts. This is the clearest case of a numeric threshold that reads as a rule but is self-policed. |
| #4 Type research / A2 verify-don't-assume | "Principle 2: Read Primary Sources", "Principle 4: Inspect Real Data" with PyMySQL dict/JSON minimal test (SKILL.md:138-262); WORKFLOW.md Steps 3-4 (60-150) | A local reproduction script (WORKFLOW.md:84-150) — verification by experiment, written as a template. |
| #20 Execution Boundary (the 5 WHERE/WHAT/HOW questions, CLAUDE.md:102-110) | "Boundary Verification" section (SKILL.md:279-325) | Checklist; points to .claude/checklists/execution-boundaries.md. |
| #2 Progressive Evidence | local_check requires "ground truth (Layer 4 evidence)"; WORKFLOW Step 6 "Verify Fix" (WORKFLOW.md:178-200) | Prose. |

Lines from real failure: the Boundary Verification section was added on 2026-01-03, recorded in .claude/evolution/2026-01-03-skill-integration-complete.md:1-30 ("integrating boundary verification into all three target skills (research, code-review, error-investigation)... Lines added: ~50"). That in turn descends from .claude/abstractions/failure_mode-2026-01-03-boundary-blindness.md and META-2026-01-03-boundary-blindness-graduation.md, and the 2026-01-0x PDF/Lambda bug-hunts. This is the single best-documented lesson -> principle (#20) -> skill-section path in the repository, and it has file-level provenance on both ends. The PyMySQL "not all arguments converted" example (WORKFLOW.md:53-150, SKILL.md:154-175) reads like a real incident but I found no dated record of it.

### 2c. testing-workflow (.claude/skills/testing-workflow/)
Files: SKILL.md (211), PATTERNS.md (366), ANTI-PATTERNS.md (194), DEFENSIVE.md (644), PROGRESSIVE-TESTING.md (432), LAMBDA-TESTING.md (562).

Metadata (SKILL.md:1-25): name testing-workflow; description "Write comprehensive tests following project conventions (tiers, patterns, anti-patterns)..."; domain: null (i.e. declared domain-agnostic, although the body is full of Lambda/LINE bot specifics); tuple_binding {Aspects, methodology}; local_check: "Tests pass, sabotage verification succeeds (break code → test fails), coverage >80%, no anti-patterns present"; entities: test, test_tier, fixture, mock, assertion, test_marker; relations: test_belongs_to_tier, test_uses_fixture, test_mocks_dependency, test_asserts_outcome, test_marked_with_category, test_validates_component.

Principles cited: #2 by number (DEFENSIVE.md:91 "See CLAUDE.md Principle #2"); #1 by quotation (DEFENSIVE.md:3 "Fail fast and visibly when something is wrong. Silent failures hide bugs."); #10 and #19 by content; #9 by concept (SKILL.md:85-100 "Synchronize Loop").

TRACE table:

| Principle | Rule/procedure | Verification |
|---|---|---|
| #10 "After writing test, break code to verify test catches it" (testing-principles.md:13, 23) | Checklist step 6 "Verify test can fail: Sabotage code, test should fail" (SKILL.md:134, 144); DEFENSIVE.md:140-415 step-by-step sabotage process, "What to Sabotage", sabotage checklist, worked scheduler example with three sabotages each shown failing (DEFENSIVE.md:368-415) | This IS a verification procedure for the principle, and it is self-evidencing: the output (test fails when code is broken) proves the test is real. Best example in the repo of a principle converted into a procedure whose result is observable. But performed by hand; no mutation-testing tool is wired in. |
| #19 Cross-boundary / #20 | "Docker-Based Testing for Lambda Functions" (SKILL.md:52-81); LAMBDA-TESTING.md Patterns 1-13 | Real scripts and a CI gate are named: `./scripts/test_line_bot_docker.sh`, `.github/workflows/deploy-line-dev.yml` "Tests block deployment if imports fail" (SKILL.md:59-75). These exist in the other project, not here (this repo's workflows are claude-*.yml and linear-idea-to-prd.yml). |
| #2 Progressive Evidence | "Validate multi-layer outcomes (status code → logs → data state)" (SKILL.md:149); DEFENSIVE.md:47-91 | Prose pattern. |
| #1 Defensive | DO/DON'T table (SKILL.md:194-203): "`return True/False` (pytest ignores!)", "`AsyncMock` for async methods" | Human review. |

Lines from real failure: SKILL.md:54 "**NEW: Docker-based testing prevents 'filesystem unaware' deployment failures**", :69 "'cannot import handle_webhook' caught before production", :81 "See: `.claude/specifications/workflow/2025-12-29-implement-test-workflow-to-reduce-false-positive-deployment.md`". Matching incident: .claude/bug-hunts/2025-12-28-linebot-import-error-custom-error-message.md (title match; not opened). Here the lesson went one step further than prose: into a script and a CI gate, i.e. it left the skill and became external enforcement.

## 3. Anatomy of a skill here

- Files: a directory under .claude/skills/<name>/ with SKILL.md as entry point plus topical sibling files in CAPS (PATTERNS.md, ANTI-PATTERNS.md, WORKFLOW.md, checklists) and sometimes scripts/. Described in .claude/skills/README.md:11-15: "Has a YAML frontmatter with `name` and `description` for auto-discovery ... Uses progressive disclosure (SKILL.md entry point + detailed supporting docs)".
- Metadata schema, two generations: (a) Claude Code native: name, description; (b) "Agent Kernel Protocol (Principle #29)": domain, tuple_binding{slot,effect}, local_check, entities, relations. Every skill I opened has tuple_binding = {slot: Aspects, effect: methodology} — the field carries no information because it never varies. A third, different schema exists in skill.yaml for dslp-core (metadata.type, invocation, capabilities with layer/input/output — .claude/skills/dslp-core/skill.yaml:1-30) and a fourth in sameness-testing/_manifest.yml (triggers, tools, scenarios, dependencies, related_commands).
- Progressive disclosure: two-level in practice (SKILL.md -> sibling files via "Next Steps"). Skill Builder describes a 4-level version (Overview / Quick Start / Detailed / Reference, skill-builder/SKILL.md:207-364).
- Applicability: "When to Use This Skill" with ✓ and "DO NOT use this skill for" with ✗ (database-migration/SKILL.md:37-49; research/SKILL.md:35-48). testing-workflow has none.
- Decision trees: ASCII trees near the top (database-migration/SKILL.md:53-71; research/SKILL.md:52-80).
- "Loop Pattern" block: research and testing-workflow each name which feedback-loop type they belong to and which commands to use (research/SKILL.md:84-101; testing-workflow/SKILL.md:85-100). This is the only place skills are tied to the metacognitive taxonomy.
- local_check: a single English sentence of conjoined success conditions. Not a command, not a predicate, no evidence layer tag.
- Is the metadata read by code? Partly, and not the interesting part.
  - Claude Code itself reads name/description for discovery (README.md:11-15).
  - .claude/helpers/skill-loader.mjs parses frontmatter "for injection into agent prompts" (lines 1-40, SS-52). A grep of that file for local_check / entities / domain returned nothing. It is referenced only by helpers/cognitive-prompt.mjs and two docs/diagrams files; it is not wired into settings.json.
  - .claude/helpers/registry-loader.mjs validates tuple_binding.slot/effect (lines 321-330) — but for the AGENTS registry, not for skills.
  - .claude/settings.json contains exactly one hook (UserPromptSubmit -> scripts/hooks/user-prompt-submit.sh), which cats a fixed JSON telling the model that agent-kernel MCP tools exist. permissions.allow and .deny are both empty arrays.
  - .claude/kernel/aspects.yaml binds skills to principles by "aspect" (e.g. visual_fidelity: principles [...] + skills [sameness-testing, frontend-design, template-cloning], aspects.yaml:44-73) — a declarative principle<->skill association, read by the model (and possibly the agent-kernel MCP server; not verified).
  Conclusion: entities/relations/local_check are read only by the model. Nothing fails if they are wrong.

## 4. Skill Builder

.claude/skills/skill-builder/SKILL.md (933 lines). First committed 2026-01-26 in "Add Agent Kernel + Claude-Flow integration foundation"; it carries .claude-flow/metrics files — it is a third-party (claude-flow) generic skill, not written from this project's experience.
- Its own local_check states the whole scope: "Valid YAML frontmatter (name + description) AND 4-level progressive disclosure structure AND skill directory properly organized" (SKILL.md:10).
- What it produces: a directory, a SKILL.md with name/description, optional scripts/resources/docs, from three templates (Basic / Intermediate / Advanced, SKILL.md:581-830).
- What it checks: a "Validation Checklist" (SKILL.md:540-580) of structural items (frontmatter present, description length, file layout, links).
- A grep of the file for "principle" matches only the retrofitted header comment "# Agent Kernel Protocol (Principle #29)" (line 5). It does not ask what principle a skill embodies, what failure motivated it, how the skill is verified, or when it stops applying. It does not even generate the Protocol fields (domain/local_check/entities/relations) that its own frontmatter has.
- The closer candidate is agent-kernel-management (.claude/skills/agent-kernel-management/SKILL.md, 423 lines, single commit bed3bc1 on 2026-02-02): local_check "Component has valid Protocol signature with domain, tuple_binding, local_check, entities, relations". Also structural: it checks that the fields exist, not that they are true.
- The actual principle-aware procedure is not a skill at all; it is prose in P35 (DETECT -> MAP -> INSTANTIATE -> CHECKLIST -> EXECUTE, CLAUDE.md:408-413) and the `adding_derived` extension protocol in kernel/principles.yaml:404-408 ("Identify the axioms it derives from / Write explicit reasoning chain / Add instantiation_domains with concrete examples / Update usage_index"). Nobody turned P35 into a builder.

## 5. Declarative versus procedural, in the repository's words

- .claude/AGENT-KERNEL.md:233: "**Key insight**: Domain packs are **declarative** - they define WHAT, not HOW. Skills (`.claude/skills/domain-*`) provide the procedural HOW."
- .claude/skills/dslp-core/skill.yaml:67-69: "DSLP Core is implementation-agnostic - all domain knowledge lives in domain packs" / "Domain packs are declarative (schemas, patterns, mappings)" / "Domain skills are procedural (actual code generation logic)".
- .claude/domain_packs/README.md:3: "Domain packs contain **declarative knowledge** for the DSLP ... framework."
- docs/dslp-architecture.md:28-39: "DOMAIN PACKS (Declarative Knowledge)" over "DOMAIN SKILLS (Procedural Implementation)".
- CLAUDE.md:390 (P33): Memory = "Episodic (Blackboard, 'what happened'), Semantic (Graphiti, 'what's true'), Procedural (Agent Kernel, 'how to think')"; CLAUDE.md:376 "Cognitive strategies = Principles".
- kernel/aspects.yaml:7-8: "aspects.principles → reasoning context (WHY tradeoffs)" / "aspects.skills → Strategy selection (WHAT tools available)".
- .claude/abstractions/architecture-2025-12-25-skill-types-generalized-vs-domain-specific.md:14-22: "Type 1: Generalized Skills — 'Step to think/do X for all X' ... Type 2: Domain-Specific Skills — 'Step to do Y, only Y'".
- CLAUDE.md:142: "The tuple is the OS; commands are apps running on it."
So the stated stack is: axioms (self-evident) -> principles (WHY) -> domain packs (WHAT, declarative vocabulary) -> skills (HOW, procedural) -> commands (modes that fill tuple slots) -> agents (activation patterns, CLAUDE.md:369).
The line is drawn clearly only inside DSLP (pack vs domain-skill). Ordinary skills blur it: database-migration is ~60% declarative world-facts about MySQL (gotchas, safety table) and ~40% procedure. I did not read .claude/agents/ beyond seeing that agents/README.md and agents/verifier.md use tuple_binding/local_check.

## 6. Unabsorbed principles; rules that need outside enforcement

Not absorbed by any skill I saw (remain prose the model must remember):
- #0 Linear task management (a command exists, /task-manager, and a task-managing skill — partially absorbed).
- #12 OWL relationship analysis; #21 Deployment blocker resolution; #23 Configuration variation axis; #34 Occam's razor (partially instantiated in mcp-integration only; the table at mcp-adoption-principles.md:66-71 lists Error Handling with skill "—"); #35 itself; meta-#28 Semantic scope disambiguation; #9 exists only as a paragraph inside two skills.
- All of #26-#33 (architecture descriptions).
- #3, #5, #14, #17, #22 are stubs marked NOT APPLICABLE here, yet the database-migration skill that would absorb #5 is present — principle and skill are out of step with each other and with the project.
Absorbed best (appear as concrete procedure in more than one skill): #2 (error-investigation/SKILL.md:147 "This is the AWS-specific application of **Progressive Evidence Strengthening**"; speculative-pruning/SKILL.md:61 "### 2. Progressive Evidence (Principle #2)"), #20, #15 (infrastructure-verification/SKILL.md:69 "From CLAUDE.md Principle #15", sourced from bug-hunts/2026-01-05-pdf-s3-upload-timeout.md), #10, #19.

Does the repository recognise that some rules cannot be trusted to a skill? Yes, in one place, empirically:
- .claude/skills/mcp-integration/SKILL.md:52-54 escalation ladder: "Level 2: + UserPromptSubmit hook <- For protocol enforcement ... Level 4: + allowedTools <- For permission issues"; :128-130 "**Works when**: Need mandatory protocol enforcement ... **Evidence**: Tests 2-3 — Agent-kernel protocol was reliably enforced with hook injection. Without hooks (tests 1-5), CLAUDE.md alone was insufficient". That is a measured finding that prose does not bind behaviour and a hook does.
- mcp-adoption-principles.md:18-21 encodes it as levels: "Level 1: + One declarative instruction / Level 2: + One enforcement mechanism".
- testing-workflow/SKILL.md:72-75: CI gate "Tests block deployment if imports fail".
But it is not generalised into a class of rules. In this repository: settings.json permissions are empty (allow: [], deny: []); the one hook injects a reminder, it blocks nothing; the migration "Safety" items (DROP TABLE, DELETE without WHERE) are checkboxes; .claude/checklists/ (6 files) and .claude/invariants/ are documents; #21 actually licenses the agent to bypass a deployment blocker on its own judgement ("Choose LEAST RESISTANCE (bypass) when...", deployment-principles.md:69). No file distinguishes "advice" from "prohibition", and nothing addresses spending or irreversible actions as a category. skills/agency-copywriting/GUARDRAILS.md exists (not read).

## 7. Evidence of use

Git: 100 commits total, first 2026-01-21, last 2026-02-12; not a shallow clone. So the whole visible history is three weeks.
- database-migration, research, testing-workflow, error-investigation, infrastructure-verification, code-review, deployment, refacter, template-cloning, sales-landing-page, webapp-testing: exactly 2 commits each — c88b05e (2026-01-22, bulk import inside "Complete Linear → GitHub → Claude pipeline...") and a3c6424 (2026-02-02, bulk frontmatter). Zero content edits in this repo.
- sameness-testing, dslp-core, domain-web-animation: 1 commit (the import).
- skill-builder: 2 (2026-01-26 claude-flow import; frontmatter). agent-kernel-management: 1. speculative-pruning: 1 visible.
- Written here from this project's own work: batch-processing-pipeline (dae2234, 2026-02-01, "Add batch-processing-pipeline skill from SS-85 learnings"; README.md:340 "**Source**: SS-85 Lead Enrichment & Qualification System"), task-managing (1d01584), mcp-integration (carries its own test evidence), google-sheets (3 commits), social-media-scraping and agency-copywriting (c8ea379). Also the deleted n8n-workflow-development (743 lines + index.md 374 + docs/patterns.md 327) and two-layer-n8n-architecture (754 lines), with consolidate/2026-01-21-n8n-workflow-lessons.md as their lesson source — all removed 2026-02-06.
References from .claude/{journals,bug-hunts,reports,evolution,abstractions,observations,reflections} (file counts by grep): error-investigation 18, skills/research 9, testing-workflow 8, database-migration 4, sameness-testing 2, infrastructure-verification 1, skill-builder 0, speculative-pruning 0, agent-kernel-management 0, batch-processing-pipeline 0.
Reading: error-investigation, research and testing-workflow were lived in — in the previous project (bug-hunts dated 2025-12-25 to 2026-01-05 predate this repo's first commit). skill-builder, agent-kernel-management and speculative-pruning were written or imported once and never referenced. skills/README.md says "17 Claude Code skills" (line 5) while the directory holds 33 and the README still lists the deleted n8n skill (lines 287-311): the index itself is stale.

## 8. Independent interpretation

Is "skills absorb principles" what happened? Partly, and unevenly.

What is true:
- The direction of travel in the lived skills was failure -> bug-hunt -> abstraction -> principle -> a section added to several skills. Boundary blindness (2026-01-03) is documented end to end. So principles here are mostly CONDENSED INCIDENTS, and skills are where the incident's concrete form is kept. That is closer to "skills and principles are two compressions of the same lesson at different levels" than to "a principle is fed in and a skill comes out".
- In three places a principle really did become a procedure with an observable result: test sabotage (#10), verify_schema.py and the uncommented-date-column query (#2 for schemas), Docker import test + CI gate (#19/#20). In each, the mark of real absorption is the same: the check produces evidence without anyone needing to recall the principle.
- P35 names the mechanism correctly and the n8n N1-N16 table had the right shape (`instantiates: P1`, `domain_rule: ...`).

What is flattering:
- Most of each skill is an ordinary how-to with good examples. Principle citations are sparse (research cites 3 by number at the very end; database-migration cites none by number; testing-workflow one). The "From CLAUDE.md:" quotations in research and database-migration quote sentences that are no longer in this CLAUDE.md.
- The formal metadata was sprayed onto 31 skills in one commit, has a constant tuple_binding, and is not consumed by anything that can fail. It gives the appearance of a typed system.
- Direction is often reversed relative to the owner's model: the skill came first (imported), the principle number was attached later.
- The system could not keep its own exemplar alive: the n8n skill was deleted and three files still point to it, with no detector. `/evolve kernel` is claimed to detect exactly this (CLAUDE.md:227-240) but the dangling references show it did not, or was not run.

What a real principle-to-skill pipeline needs that this lacks:
1. Traceability as data, both ways. Each skill rule carries `instantiates: <principle id>` and `learned_from: <incident id>`; each principle lists its instantiations. The n8n table had the first half. Nothing has the incident link as a field.
2. A check per rule, classified by who can run it: (a) executable predicate (script/query/test), (b) observable-by-procedure (sabotage), (c) judgement only. Today local_check is one sentence mixing all three. Rules of type (c) should be labelled as unverified rather than counted as absorbed.
3. A test that fails when the principle is violated. For skills that means scenario evaluations: a task where following the skill and not following it give different observable outcomes (the mcp-integration skill's "Tests 1-5 vs 2-3" is the one instance of this style here). Without it there is no evidence a skill changes behaviour at all.
4. Staleness detection. Skills embed dated world-facts (MySQL 8.0.12 behaviour, Lambda paths, a table removed in migration 018). Needed: declared assumptions (stack, versions, project facts) checked against the project — this repo would have flagged database-migration immediately, since CLAUDE.md says "no database" — plus reference integrity (dangling paths), last-exercised dates, and a retire path.
5. An explicit split between advice and enforcement. Anything about permissions, spending, irreversible or destructive operations must compile to a hook, permission rule or CI gate, with the skill only explaining it. The repository found this empirically once (hook vs CLAUDE.md) and did not generalise.
6. An applicability contract that is testable. "When to use / when not" exists as prose; the 2-attempt threshold in research is self-counted. A pipeline needs triggers a harness can evaluate.
7. Separation of world-claims from procedure inside a skill, so facts can be re-verified independently of steps.
8. A meta-skill that starts from the principle and the incident, not from a directory template: essentially P35's five steps plus items 1-6 as required outputs. The present Skill Builder would have to be replaced, not extended; agent-kernel-management is the nearer ancestor but checks presence of fields, not their truth.

Caution for the synthesis: the claim "error bounded by check frequency" (CLAUDE.md:162) and similar are asserted, not measured. The only measured claim I found about any of this machinery is the mcp-integration hook experiment.

## What I did not read

- Read in full: .claude/CLAUDE.md; principles/README.md, index.md, data-, testing-, deployment-, configuration-, mcp-adoption-, meta-, integration-principles.md; database-migration/SKILL.md; testing-workflow/SKILL.md; skills/README.md lines 1-400; settings.json.
- Headings/grep only: principles/service-integration-principles.md; skill-builder/SKILL.md lines 60-933; research/SKILL.md after line 120, research/WORKFLOW.md, research/INVESTIGATION-CHECKLIST.md (not opened beyond grep); testing-workflow supporting files (PATTERNS, ANTI-PATTERNS, DEFENSIVE, PROGRESSIVE-TESTING, LAMBDA-TESTING); database-migration MYSQL-GOTCHAS.md, RECONCILIATION-MIGRATIONS.md; verify_schema.py (first 25 lines); docs/DATABASE_MIGRATIONS.md (headings).
- Frontmatter + grep only: error-investigation, agent-kernel-management, speculative-pruning, infrastructure-verification. sameness-testing: _manifest.yml only (README, screenshot-protocol, .py/.js not read).
- Not opened at all: the other ~20 skills (so "for the remaining skills read skill.yaml or first 40 lines" was NOT done, except dslp-core/skill.yaml lines 1-30); skills/README.md after line 400; .claude/agents/, commands/, templates/, checklists/, invariants/, journals/, reports/; kernel/axioms.yaml, schema.yaml, frames.yaml, glossary.yaml; helpers bodies (only heads and greps); scripts/hooks/stop.sh; .github/workflows contents.
- abstractions/: one file, 70 lines. evolution/: one file, 30 lines. bug-hunts/: one file, 40 lines plus a grep. The other entries were seen by filename only.
- Reference counts in section 7 are grep file counts, not read for context.
- Whether the agent-kernel MCP server (outside .claude/) reads skill frontmatter or aspects.yaml was not checked.
