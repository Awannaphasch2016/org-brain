# Source pack: 5 Infrastructure

147 ideas reported by the full read that the merged gap list did not hold. Each line: the idea, the source's words, the place. A mark after the place says whether the quote was found there by a script: ok, ok-elsewhere (in the file, not at that line), or unchecked.

## From T1-01-karant

- Borrowed instructions are committed whole, so a change arrives as a diff | "a skill cannot change under you without a commit saying so" | sk/NOTICE.md:27 [ok]
- A value has one home and is pointed to, never copied | "the value stays in one home with one revoke point, and whoever writes the reference never holds it" | sk/doppler/SKILL.md:45 [ok]
- Four layers kept apart: organization, execution, presentation, infrastructure | "the mapped line is ORGANIZATION only" | sk/map-workflow/SKILL.md:89 [ok]

## From T1-02-karant

- Procedures name concepts; one table alone turns a concept into the outside system's label, so changing system rewrites one file | "This table is the only place a concept becomes a label string." | WG/read-ops.md:15 [ok]
- A dependency with no named seam is invisible; the publishing host needed its own seam | "It had no seam and no migration triggers until 2026-08-13, so it was invisible" | WG/publish-ops.md:16 [ok]

## From T1-03-karant

- People and agents call the same function; an operation that exists only for one caller is the defect | "the only fix that does not recur is for the browser and the agent to call the same function" | docs/adr/0006-one-door.md:43 [ok]
- An agent given a partial interface grows its own way in | "an agent that grows its own way in is the colleague who bypasses the team's interface" | CLAUDE.md:362 [ok]
- Shared knowledge is reached through files from any runtime; a runtime's shortcut is only convenience | "the shortcut is a convenience — the file is the authority" | CLAUDE.md:1188 [ok]
- The extra intelligence of working locally comes from the tools around the model | "The lift is a property of the tooling environment, not of the model." | changes/portable-intelligence/contract.md:49 [ok]
- A boundary is defined by what could be swapped behind it, not by where the code sits | "a boundary defined by *where a component sits* cannot detect its own violation" | docs/adr/0002-tracker-substrate-seam.md:79 [ok]
- Model, runtime and channel are three separate settings, recorded separately | "three axes, three fields, so a later reader can tell what actually varied" | docs/experiments/exp-007-harness-portability.md:60 [ok]

## From T1-04-karant

- An instruction file can be cut off silently at a size limit; a check that refuses catches the machine not set up for it | "Codex silently truncates project docs at 32 KiB by default. Remedy ruled: configure the cap per machine, and a refusing check (canary --fits) catches the unconfigured box." | conclusions.jsonl:2 [ok]
- One governing file serves several model engines, read as the same bytes | "The constitution is one file under three engines: CLAUDE.md is a symlink to AGENTS.md" | conclusions.jsonl:1 [ok]
- What each machine may read or write follows from the grade of key it holds, and a network limited to named hosts makes leaking impossible | "the reader/writer split falls out of the key grade" ... "a tenancy poka-yoke (cannot exfiltrate)" | capability-trials.jsonl:23 [ok]

## From T1-06-karant

- Each machine writes locally and a relay ships it; the row shape is agreed first | "a store the writers cannot reach DEGRADES INTO A MIRROR SILENTLY" | G:459 [ok]
- Waiting for a person is stored state, never held by the engine | "'wait for a human' is STATE, not compute, and must never live in a compute engine" | G:465 [ok]
- Before a move, state what must stay true; evidence cannot supply that | "evidence tells you WHETHER a property holds; it cannot tell you WHICH properties must hold" | G:467 [ok]
- Machines are independent only through a shared medium | "a GOAL that requires a strong shared medium" | G:471 [ok]
- Every channel ends by appending one event of one shape | "separate TRANSPORT from RECORD" | G:431 [ok]
- Uncommitted work in a shared folder has no author | "THE WORKING TREE HAS NO landed_by" | G:490 [ok]

## From T1-07-karant

- An instruction file past the reader's size cap is cut silently; the rest does not exist for that reader | "No error, no warning, no marker." | second-engine-transposition-2026-0914.md:143 [ok]
- A capability is abstract and bound to a swappable best implementation; protocol coverage predicts where capability moves next | "capabilities (abstract) bound to champion implementations (swappable)" | protocol-map-2026-0906.md:5 [ok]

## From T1-08-karant

- Whether a worker pulls work or is called depends on whether it can be reached. | "A pull-based queue is how you reach a box you cannot call." | /home/user/awannaphasch2016/karant/docs/spec/DAYTONA-RUNNER.md:34 [ok]
- A work queue: claim without waiting on another's lock, oldest first, capped attempts, a reaper for stale claims. | "so two runners take different jobs rather than one waiting on the other's lock" | /home/user/awannaphasch2016/karant/docs/spec/RUNNER.md:210 [ok]
- Scheduled delivery can be skipped or doubled, so every step is safe to repeat on a natural key. | "a run can be skipped silently or fired twice" | /home/user/awannaphasch2016/karant/docs/spec/PHASE-1.md:276 [ok]
- A remote actor stops when it cannot reach home, and reports in so that revocation reaches it. | "Cannot reach Karant, stop." | /home/user/awannaphasch2016/karant/docs/spec/RUNNER.md:467 [ok]
- A shared result shape is the contract; a new venue behind it inherits everything that reads the shape. | "The result shape is the contract." | /home/user/awannaphasch2016/karant/docs/spec/DAYTONA-RUNNER.md:75 [ok]
- A worker receives only what its job needs; the source corpus never enters. | "The corpus never enters the container" | /home/user/awannaphasch2016/karant/docs/spec/RUNNER.md:245 [ok]
- Text generated with two clients' data in context cannot be separated afterwards. | "cannot be redacted afterwards" | /home/user/awannaphasch2016/karant/docs/spec/PHASE-1.md:165 [ok]

## From T1-10-karant

- A retry key comes from stored state, never from a clock or a random value | "the first symptom is an invoice" | docs/spec/SPRINTS.md:906 [ok]

## From T1-12-ss-automation

- Boundaries come in named kinds: phase (in time), service (in space), data (type system), time (state change), plus workflow, process, network, permission, deployment | "Each boundary represents a discontinuity where assumptions, configurations, or type systems change" | abs/architecture-2026-01-03-cross-boundary-contract-testing.md:13 [ok]
- Where a setting lives is decided by what makes it vary (secret, per environment, complex, static), and it is read once at start | "Choose config mechanism by WHAT varies" | .claude/CLAUDE.md:113 [ok]

## From T1-13-ss-automation

- Five kinds of entity to name at a boundary (code, runtime, infrastructure, storage, permission), then check their properties and their relations | "For each entity, note ARN/ID/name" | ENT:323 (:306-325) [unchecked]

## From T1-14-ss-automation

- Five kinds of boundary between parts (service, data, phase, network, permission), each described by its contract, how the contract is enforced, and what happens when it is broken | "- **Contract**: What format/protocol is expected? - **Validation**: How is contract enforced? - **Failure mode**: What happens if contract violated?" | architect.md:103-146 [ok]
- Boundaries are mapped as carefully as components | "**Don't skip boundary analysis** (boundaries reveal integration issues)" | architect.md:904 [ok]

## From T1-15-ss-automation

- One central repository holds the shared rules and commands; separate projects receive copies by a sync script | "# Copy Agent Kernel from hub" | new-project.md:97-102; "./scripts/sync-kernel.sh project-name" :235 [ok]

## From T1-17-ss-automation

- Plain language is the main interface; a table maps phrases to an intent and the intent to a backend call | "Low cognitive energy - just say what you want. Natural language is the primary interface." | commands/task-manager.md:123 (tables :306-339) [ok]
- A tool is used in tiers: a small always-present set, and the full API reached directly when the intent needs it | "conceptually aware of the FULL Linear API surface" | commands/task-manager.md:26-27 (:437) [ok]

## From T1-18-ss-automation

- Each carrier (backend) is described by its capabilities and its limitations, and selection rules read those. | "selection_criteria:" | domain_packs/web-motion/backends.yaml:163 [ok]
- Rules, code and infrastructure are three layers that must be changed together, in a stated order. | "Must maintain contract between all three layers" | evolution/2026-01-02-infrastructure-application-contract.md:368 [ok]
- What was tested is exactly what is released: build once, identify by content digest, never by a movable tag. | "Use immutable image digests, not tags." | evolution/2026-01-03-deployment.md:67 [ok]

## From T1-19-ss-automation

- Reason to take the outside tool anyway | "No Reinvention: Leverage Linear's mature task management" | evolution/2026-01-21-task-manager-linear-backend.md:127 [ok]
- Use what the tool already does before building one's own | "Use charting framework's built-in features instead of custom implementations" | evolution/2026-01-05-data-visualization-principles.md:82 [ok]
- Promises break where one part hands to another; four kinds of border | "Tests transitions between boundaries (phase, service, data, time), not just behavior within boundaries." | evolution/2026-01-04-principle-first-architecture-complete.md:84 [ok]

## From T1-20-ss-automation

- Access to a system and knowledge of how to use it are two separate things, kept in two mechanisms and changed independently | "Skill+MCP  = \"I know how to Y using X\" | 2025-12-25-skills-vs-mcp-modularity-principles.md:330 [ok]
- A tool with no procedure attached leaves the agent able but not competent | "Claude would have tools but not know how to use them effectively" | 2025-12-25-skills-vs-mcp-modularity-principles.md:299 [ok]
- What was tested is the very thing that ships: build once, move the same unchangeable artefact, identify it by its digest | "Rebuild = risk. Same artifact = confidence." | principles/deployment-principles.md:27 [ok]

## From T1-21-ss-automation

- Where a platform's cache cannot be cleared, replace whole (delete and create) instead of editing in place | "prefer atomic replacement (delete+create) over incremental mutation for configuration changes" | .claude/principles/integration-principles.md:144 [ok]
- What an outside service demands decides whether work gets its own repository | "the **service's constraints** determine whether the workflow needs its own repository" | .claude/principles/service-integration-principles.md:9 [ok]
- One repository is the source of the agents' rules; others receive copies by a sync script, or they drift | "Agent Kernel drifts between hub and spokes." | .claude/principles/service-integration-principles.md:199 [ok]
- Skills are of two kinds, method and domain knowledge; some are both, so the kind is a field, not a folder | "Binary classification (generalized vs domain) oversimplifies" | what-if/2025-12-25-reorganize-skills-by-type.md:230 [ok]
- Do not move files an agent discovers until how it discovers them has been tested | "Never: Reorganize without validating discovery mechanism first" | what-if/2025-12-25-reorganize-skills-by-type.md:556 [ok]
- Each step adds its own fields to one shared state, and the state says which step added which | "Each node enriches the `AgentState` for the next node" | docs/BOT_REASONING_DESIGN.md:880 [ok]

## From T1-22-ss-automation

- The store that holds everyone's state is itself kept by a separate, simpler means (a bootstrap layer) | "This is the chicken-and-egg infrastructure - can't use remote state that doesn't exist yet." | docs/adr/007-single-root-terraform-architecture.md:47 [ok]

## From T1-23-ss-automation

- A layer that advises is not a layer that executes; a recommendation does nothing until someone acts on it | "Claude-Flow is a coordination/advisory layer. It does NOT execute agents." | docs/diagrams/claude-flow-vs-claude-code-explained.md:180 [ok]
- Registering an agent in a registry is not running it | "Registers agent in registry" | docs/diagrams/claude-flow-vs-claude-code-explained.md:178 [ok]
- An agent is defined once, in the format of the system that actually runs it; two definitions drift | "Result: Double work, divergent systems" | docs/diagrams/unified-agent-solution.md:21 [ok]
- Whether an agent file is read at all depends on its place and its schema, not its content | "Create the file in the correct location: `.claude/agents/coder.md` (not subdirectories)" | docs/diagrams/prompt-stages-visual.md:284 [ok]
- Prefer the built-in path over a wrapper; every wrapper is a thing to keep alive | "Another moving part" | docs/diagrams/unified-agent-solution.md:102 [ok]
- Where a setting lives is decided by what makes it vary | "Configuration has a "variation axis" | docs/guides/configuration-variation.md:13 [ok]
- Settings are read once at start, so one run sees one world | "Read values ONCE at startup (singleton pattern)" | docs/guides/configuration-variation.md:141 [ok]
- What code depends on changes first, then the code | "Deploy Schema Migration FIRST" | docs/guides/infrastructure-application-contract.md:73 [ok]
- Several repositories take their skills, commands and principles from one hub by a sync script | "Script to copy skills, commands, principles to spoke repos" | docs/guides/README.md:107 [ok]

## From T1-24-ss-automation

- The agents' shared instructions (commands, skills, principles) live in one hub repository and are copied to each spoke; the hub is the only place they are edited. | ".claude/                    # Agent Kernel (source of truth)" | multi:90 [unchecked]
- A copied (synced) file is never edited where it lands, because the next sync overwrites it; local additions go in a separate, unsynced folder. | "Don't modify synced files in spokes. Changes will be overwritten on next sync. Use `local/` for spoke-specific additions." | multi:365 [unchecked]
- A spoke may extend the shared kernel but only by adding beside it, never by changing it. | "Spokes can extend the Agent Kernel with local additions:" | multi:353 [unchecked]
- Sync deletes at the destination what the hub no longer holds (rsync --delete), so removal propagates as well as addition. | "rsync -av --delete \"$src/\" \"$dst/\" | multi:178 [unchecked]
- Whether work gets its own repository is decided by what the outside service demands (it needs the repo root), not by taste; the reason is written down. | "**Document service requirements**: Note why each spoke needs a separate repo." | multi:408 [unchecked]
- A stated list of when NOT to use the arrangement sits beside when to use it. | "### Don't Use Hub-Spoke When:" | multi:67 [unchecked]
- Sharing has a stated cost: a change made anywhere reaches everyone at once, and sharing is refused among untrusted siblings. | "Security concerns (untrusted sibling projects)" | venv:391 [unchecked]
- A shared arrangement carries a named fallback and the exact conditions under which to use it. | "**When to use fallback**:" | venv:129 [unchecked]
- The local environment and the CI environment are deliberately different, and the reason is given. | "**Why**: CI environments are ephemeral (no sibling projects), shared venv not available." | venv:267 [unchecked]
- Where a platform cannot follow the rule (the scheduler speaks only UTC), the exception is named as a platform limit and a conversion table is kept beside it. | "EventBridge uses UTC cron expressions (platform limitation), but schedules execute at Bangkok time equivalent:" | tz:58 [unchecked]
- A setting the code depends on is part of a contract between infrastructure and application. | "TZ is part of Lambda contract" | tz:339 [unchecked]
- Orchestration (which step follows which) is kept in one layer and logic (what a step does) in another, joined by one HTTP call. | "n8n (Orchestration Layer)       Python (Logic Layer)" | drive:8 [unchecked]
- A service exposes a health endpoint that tests its outward connections. | "Check Drive and Sheets API connectivity." | drive:69 [unchecked]

## From T1-25-agent-kernel-mcp

- In this runtime, parallelism exists only if all launches are in one message; broadcast between agents is not supported. | "All Task calls must be in SINGLE message for parallelism" ... "Not directly supported - use file-based communication" | schema:2346, 2406 [unchecked]
- A project's own copy of an asset wins over the bundled default. | "you can override any bundled asset by placing your version in `.claude/` within your project" | README:48-54 [unchecked]
- The server offers two layers of tools: fetching knowledge, and running the protocol. | "Provides 16 MCP tools organized in two layers" | README:7-21 [unchecked]
- Where a setting lives is chosen by what varies. | "Choose config mechanism by WHAT varies" | CLAUDE:113 [unchecked]
- Logs are written so the story can be rebuilt, and where one logs decides what survives a failure. | "WHERE you log determines WHAT survives Lambda failures." | CLAUDE:98 [unchecked]

## From T1-26-agent-kernel-mcp

- Two command layers: one says when and why, the other how; both kept in step | "**Justfile** = Intent (WHEN/WHY) - \"When should I use this command?\" | commands/evolve.md:240 [ok]
- One build is promoted unchanged through every environment | "What you test is what you deploy" | skills/deployment:105 [unchecked]
- Where a secret is kept is decided by who uses it | "**The Deciding Question:** \"Does the Lambda function running in production need this value?\" | skills/deployment:158 [unchecked]
- Settings are read at one point and checked at start; a default for a required value is forbidden | "Validate ALL required environment variables at application startup, not when first used." | skills/python-env:78 [unchecked]
- A helper is run as a black box (help text first) so its source never enters context | "They exist to be called directly as black-box scripts rather than ingested into your context window." | skills/webapp-testing:14 [unchecked]

## From T1-27-agent-kernel-mcp

- One interface in tiers: core actions through MCP tools, the rest through the service's own API when the intent calls for it | "When user intent maps to advanced features, use Linear GraphQL API directly." | commands/task-manager.md:27 [ok]
- Each kind of agent failure (timeout, agent failure, context overflow, invalid output) has an ordered list of recoveries | "description: \"Agent context exceeded 200k\" | kernel/schema.yaml:2438 [ok]
- Tell an agent the intent, not the tool's name and parameters | "Claude discovers MCP tools from registration alone. Never list tool names in CLAUDE.md. Express **intent**, not **API reference**." | skills/mcp-integration/SKILL.md:202 [ok]
- A packaged server carries default knowledge that a project's own files override | "Users can override bundled resources by creating project-specific files, but the MCP works out-of-box with bundled defaults." | skills/mcp-development/SKILL.md:117 [ok]
- One version number stands for code and bundled knowledge together | "**Solution**: Version represents the **combined capability**." | skills/mcp-development/SKILL.md:191 [ok]
- A partial update can replace the whole; read, modify, write back everything | "performs a **full replacement** of the parameters object, not a merge" | principles/n8n-workflow-principles.md:54 [ok]
- Build once and promote the same artifact through every environment | "- What you test is what you deploy" | skills/deployment/SKILL.md:105 [ok]
- Wait on a condition, never on a fixed delay | "sleep 30  # ❌ Arbitrary delay, might be too short or too long" | skills/deployment/SKILL.md:336 [ok]
- Where a secret is kept is decided by who consumes it | "**The Deciding Question:** \"Does the Lambda function running in production need this value?\" | skills/deployment/SKILL.md:158 [ok]
- Stored settings are checked against the live system before deploying; the live system is the truth | "- Single source of truth (AWS infrastructure is reality)" | skills/deployment/SKILL.md:217 [ok]

## From T1-29-org-brain

- A step's working set is built from layers, each adding, removing or replacing | "Layers apply in this order; each adds to, removes from, or replaces what came before:" | harness/README.md:55 [ok]

## From T1-30-org-brain

- The agent verifies in its own sandbox first. | "CI is a second, independent check, not the first place the application runs." | K/decisions/CD-028.md:14 [ok]
- An agent going around its tools is logged as a gap in the tools. | "so we would know like when agent missed something, and then provide or improve tools" | K/decisions/CD-069.md:19 [ok]
- An interaction is described once, apart from any channel. | "What each definition asks for is described once, apart from any channel" | K/decisions/CD-043.md:27 [ok]

## From T1-31-org-brain

- A permission can last for one act only | "for that one command" | knowledge/standards/STD-SEC-005.md:12 [ok]
- A project owns its code and its own check; the platform runs that check on a copy | "The project check runs from a copy of the project folder with the project's own commands" | knowledge/standards/STD-DEV-002.md:12 [ok]
- Every capability has a defined input and output contract | "ต้องนิยามสัญญา input/output ของแต่ละ capability ได้" | SRS.txt:92 [unchecked]
- When the weak login is missing the act fails; it never falls back to a stronger one | "it never uses the owner's login" | GLOSSARY.md:89 [ok]
- A command has five fixed steps and one answer form, and two things no command may do | "There is no command that takes SQL or that deletes." | GLOSSARY.md:84 [ok]

## From T2-32-karant

- An agent, to a runtime, is whatever it can start, observe and stop; a subagent inside another agent's turn is not one, and can only be read from its parent's files | "the only agent Gas City knows is one it can start, observe and stop" | docs/record/gascity-agent-model-recon-2026-0927.md:106 [ok]

## From T2-33-karant

- Build-or-rent is decided by scoring each candidate against the declared invariants. | "is a DOWNGRADE on more invariants than it upgrades" | docs/record/infra-toolbox-recon-2026-0912.md:8 [ok]

## From T2-34-karant

- A client's code is tried unmodified in a sealed twin; the allowlist is the network shape, and a container changes where it ran, not what is proved | "containers change where it ran, not what it proves" | docs/record/s2l-bench-2026-0907.md:130 [ok]

## From T2-35-karant

- A log you cannot replay at will is not yours | "An event log whose owner throttles replay is not an event log you own." | docs/record/slack-agent-rooms-2026-0902.md:123 [ok]
- Reference design for giving many instances one rule set: cloud copy, local cache, refresh on a clock, stale warning, optional refusal to run stale | "It is the reference design for the question asked." | docs/record/settings-sync-recon-2026-0921.md:182 [ok]
- A second canonical copy creates drift and then needs a check to close it | "Introducing a cloud canonical copy would *create* the drift problem this repo does not currently have" | docs/record/settings-sync-recon-2026-0921.md:821 [ok]
- A rule's registration can be portable while the thing it calls is not; check reachability, not only placement | "The *registration* is portable; the *thing registered* is not in the clone." | docs/record/settings-sync-recon-2026-0921.md:455 [ok]

## From T2-36-ss-automation

- Each resource records what it was made for and what it is not for, so that misuse can be detected as an "intention violation". | "**Pattern**: How is entity being used? → What was entity designed for? → MATCH or VIOLATION" | .claude/checklists/execution-boundaries.md:1005 ("# NOT for: Synchronous API requests (use api-handler for that)" :1190; sources of intention :1009-1014) [ok]
- A boundary is checked against named things, not kinds of thing: which function, which database, which role. | "Identify the \"physical what\" (specific entities with ARNs, IDs, names) rather than just \"conceptual what\" | .claude/checklists/execution-boundaries.md:637 [ok]
- Five kinds of boundary, each with what to verify and its usual failure: process, network, data, permission, deployment. | "### 5. Deployment Boundary (Local → AWS)" | .claude/checklists/execution-boundaries.md:1222 (others :591, :606, :620, :1208) [ok]
- A command has two layers kept in step: an intent layer that says when and why, and an implementation layer that says how. The intent layer only ever calls the implementation layer. | "- Justfile = Intent (WHEN/WHY)" | .claude/checklists/adding-cli-command.md:217 ("- dr CLI = Implementation (HOW)" :218) [ok]
- Every member of a fleet is updated from one declared list, and a stale member is flagged by age. | "- CI/CD reads from this list to update all functions" | .claude/bug-hunts/2026-01-05-line-bot-no-response.md:290 (age rule :285) [ok]
- What the code expects from its surroundings is deployed before the code that expects it. | "- [ ] Infrastructure changes deployed BEFORE code changes:" | .claude/checklists/execution-boundaries.md:508 [ok]

## From T2-37-ss-automation

- The hard limits of the runtime are written down beside the design they shape (how many agents at once, no nesting, no direct messages, context per agent) | "| No direct messaging" | .claude/reports/2026-01-22-multi-agent-implementation.md:232 [ok]

## From T2-38-ss-automation

- An error is first mapped to the kind of boundary whose contract broke (process, data, configuration, permission, intention); using a thing against its designed purpose is a fault of its own kind | "Usage doesn't match intention (sync Lambda used for async work)" | .claude/skills/error-investigation/SKILL.md:643 (categories: same file :661-666) [ok]
- Where a secret is kept is decided by who consumes it | "Does the Lambda function running in production need this value?" | .claude/skills/deployment/SKILL.md:182 [ok]

## From T2-39-ss-automation

- Knowledge shipped inside a tool works as the default; a project's own file of the same kind overrides it | "Users can override bundled resources by creating project-specific files, but the MCP works out-of-box with bundled defaults." | .claude/skills/mcp-development/SKILL.md:135 [ok]
- Code and the knowledge bundled with it carry one version number; a knowledge-only change is the smallest bump | "Version represents the **combined capability**." | .claude/skills/mcp-development/SKILL.md:209 [ok]

## From T2-40-ss-automation

- New work goes to a name that can still move; after it passes, a fixed version is cut and the public name is moved to it | "**Create immutable version after tests pass**" | .claude/skills/testing-workflow/PROGRESSIVE-TESTING.md:321 [ok]
- A command wraps a manual sequence people get wrong, checks its preconditions, and ends by printing the next commands | "Manual merge process is error-prone (easy to forget steps, merge to wrong branch)." | .claude/specifications/workflow/2025-12-24-wt-merge-command-merge-worktree-branch-to-dev.md:18 [ok]
- A bundled script is run from its help text and not read, because reading it spends context | "They exist to be called directly as black-box scripts rather than ingested into your context window." | .claude/skills/webapp-testing/SKILL.md:35 [ok]
- An address says how a thing is to be reached, not only where it is; the same thing has several addresses with different access rules | "The path and query parameters encode access intent, not just location." | .claude/skills/url-semantic-transformation/SKILL.md:60 [ok]
- Every skill declares, in one line, the check that shows it worked, and lists the things and relations it is about | "local_check: \"Tests pass, sabotage verification succeeds (break code → test fails), coverage >80%, no anti-patterns present\" | .claude/skills/testing-workflow/SKILL.md:10 [ok]

## From T2-41-ss-automation

- Names of different kinds of component share one namespace; a collision is silent and one kind wins | "**Name Uniqueness Principle**: Command and skill names must be unique across **all** `.claude/` directories." | .claude/validations/2025-12-25-research-command-name-collision.md:212 [ok]
- An evidence record can leak the secrets it looked at: plain-text keys and a database password sit in these records (values not copied here) | "**Langfuse Configuration**:" | .claude/validations/2026-01-04-langfuse-keys-copied-to-dev-local.md:262 (values at :29-30, :71-72, :146-147, :264-265); .claude/validations/2026-01-03-precompute-running-at-533am.md:294; .claude/validations/2026-01-03-pdf-generation-works.md:68-84 [ok]

## From T2-42-ss-automation

- Parts that each work alone do not show that the hand-over between them works; the payload contract at the boundary is tested by itself. | "⚠️ WORKS IN ISOLATION (broken in chain)" | .claude/validations/2026-01-04-nightly-scheduler-workflow-chain.md:307 [ok]
- Four kinds of boundary where a contract breaks: phase, service, data, time. | "**Phase Boundary Failures** … **Service Boundary Failures** … **Data Boundary Failures** … **Time Boundary Failures**" | .claude/validations/2026-01-04-single-ticker-pdf-generation.md:370 [ok-elsewhere]
- Build once and move the same unchangeable artifact through every environment, so what was tested is what ships. | "Build once, promote same immutable image through all environments" | docs/CODEBASE_INVESTIGATION.md:391 [ok]
- A release is a pointer moved onto an unchangeable snapshot after the test; rollback moves the pointer back. | "$LATEST (mutable staging) → Version N (immutable snapshot) → \"live\" alias (production pointer)" | docs/CODEBASE_INVESTIGATION.md:338 [ok]
- Before a pipeline uses a stored reference to an outside thing, its first step asks the outside thing and stops on a mismatch. | "Query AWS for actual infrastructure IDs, validate GitHub secrets match reality." | docs/CODEBASE_INVESTIGATION.md:688 [ok]
- A secret is placed by who consumes it, the running program or the deploy pipeline, and one question decides. | "Does the Lambda function running in production need to know this value?" | docs/CODEBASE_INVESTIGATION.md:682 [ok]

## From T2-43-ss-automation

- Release by moving a pointer: new work lands in a changeable place, is tested there, is frozen as a snapshot, and only then the name users follow is moved; undoing is moving the name back | "The `live` alias is the contract with API Gateway. Until you move that pointer, users get the old code." | docs/deployment/LAMBDA_VERSIONING.md:20 [ok]
- One command surface in two layers: recipes named by intent over commands that are explicit | "WHEN and WHY to run commands"" and ""HOW to run commands cleanly" | docs/cli.md:12, :21 [unchecked]
- Whatever differs between environments is kept in one place per environment, secret or not | "Doppler holds anything that differs between environments, whether sensitive or not." | docs/deployment/DOPPLER_CONFIG.md:17 [ok]

## From T2-44-ss-automation

- A test verdict applies only to the identical thing that was tested, so the thing is built once and the same one is promoted, proved by its digest | "Can't guarantee "what you tested is what you deployed" | docs/deployment/MULTI_ENV.md:452 (principle "Build once, deploy many times." at :426) [ok]
- Separation limits how far a mistake can spread | "Reduces blast radius (dev changes can't break prod)" | docs/deployment/MULTI_ENV.md:48 [ok]
- Tool sets are bundled by role and loaded by naming roles, not configured one by one | "can dynamically import other MCP servers based on role-based environment variables" | docs/features/MCP_INTEGRATION.md:11 [ok]

## From T2-45-ss-automation

- Tools come in two classes by who uses them: tools for the agent that builds the system, and tools for the model inside the product. | "Infrastructure MCPs → Used by **Claude Code agent** … Financial MCPs → Used by **the app's LLM pipeline**" | docs/report-generation/mcp-financial-analysis-integration.md:21-23 [ok]
- A call to an outside source has an ordered list of fall-backs, and the answer records which source actually gave it. | "Implement fallback chain: MCP → yfinance → cached data" ; "state['data_source'] = 'alpaca_mcp'" | docs/report-generation/mcp-financial-analysis-integration.md:649, 922 [unchecked]
- A failing outside source is switched off automatically and the system goes on in a declared weaker mode. | "Circuit breaker pattern (auto-disable failing MCPs)" ; "Degraded mode: Generate reports without MCP enhancements" | docs/report-generation/mcp-financial-analysis-integration.md:1001-1002 [ok]
- Every tool call has one shape: server, tool, parameters, timeout; and one error type. | "async def call_tool( self, server: str, tool: str, params: Dict[str, Any], timeout: int = 30 )" | docs/report-generation/mcp-financial-analysis-integration.md:837-843 [ok]
- A secret is put into a tool's process when it starts, by a wrapper, and never sits in the tool's settings file. | "**Security**: No secrets in code or config files" | docs/tmp/MCP_DOPPLER_SETUP.md:66-71, 174 [ok-elsewhere]
