# Source pack: 5 Infrastructure

53 ideas reported by the full read that the merged gap list did not hold. Each line: the idea, the source's words, the place. A mark after the place says whether the quote was found there by a script: ok, ok-elsewhere (in the file, not at that line), or unchecked.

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
