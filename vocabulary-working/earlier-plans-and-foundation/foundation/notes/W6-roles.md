# W6 — Roles: identity, role, and the run-time capability profile (source research)

Reader notes, 21 Dec 2026. Read-only research. No repository code was run. Paths are absolute or relative to the named repository; `L` means line number.

Repositories:
- mcp-roles: `/tmp/claude-0/s/394193438995/scratchpad/src2/dl-mcp-roles/repo` (third-party, untrusted, read only)
- Karant: `/home/user/awannaphasch2016/karant`
- SS Automation: `/home/user/awannaphasch2016/ss-automation`
- agent-kernel-mcp: `/home/user/awannaphasch2016/agent-kernel-mcp`
- Org Brain: `/home/user/org-brain`

Earlier notes (REPORT.md, R3, R4, R5, R6, R8) are cited, not repeated. What they already established and I rely on: "can and may" (REPORT D3); authority computed at use from scoped, expiring licences (REPORT R3); "role" has three senses in Karant (R6 L251, L329); Assignment is named and unrealised (R6 L116); every platform agent's key carries the owner's full reach (REPORT R3 row).

## 0. Headline findings

1. mcp-roles's "role" is none of the nine things except tool availability. It is a named set of MCP servers chosen when a command-line agent is launched. It has no identity, no authority, no skills, no task.
2. Org Brain already separates identity from session, in code. It does not separate identity from role: the bus says "Identity is the agent's **name** and **role**" (`docs/agent-bus/README.md` L65) and stores one free-text `role` on the identity row (`docs/agent-bus/schema.sql` L8). That sentence contradicts the owner's rule.
3. Karant has the cleanest vocabulary for the separation (Identity, Body, Role, Assignment, Authorizer) and admits the join is not built: Assignment's "_Realization_: **none yet, and that absence is the finding.**" (CONTEXT.md L3458).
4. SS Automation and agent-kernel have profiles and no identities. An "agent" there is a type with a prompt bundle. agent-kernel literally prints "## Cognitive Profile: ${agentType}" (`src/tools/orchestration.ts` L622).
5. "Profile" is already taken in Org Brain: an **agent profile** is the agent's lasting track record (`GLOSSARY.md` L23), the opposite of a per-task bundle. The run-time bundle needs another word. I propose "loadout".
6. A role-specific runtime can be assembled per unit of work without touching identity, and the hosting runtime already supplies every mechanism. What no source supplies is the rule table, the fingerprint on the record, and a key whose scope is narrower than the owner's.
7. Tool hiding is "can", not "may". mcp-roles says so itself: "A token or login may therefore be available across roles that use the same provider." (`SECURITY.md` L5).
8. "The judge is not the doer" cannot be expressed as a profile. It is a constraint on which identity may take which part in one work item, checked before any profile is computed.
9. Aspects are concern bundles selected by a detected frame, not cognitive roles. They are the nearest precedent for "a rule table computes the bundle", and they enforce nothing.
10. mcp-roles: borrow two small ideas; do not use it.

## 1. mcp-roles in full

**Size and maturity.** About 1,780 lines in 24 files. Bash plus one embedded Python block. `git log` in the shallow clone shows one commit, `3296a7e`, dated 2026-09-30, "ci: run macOS tests under Homebrew Bash; stop init.sh cascading on old shells". The clone is shallow, so the true commit count is unknown. `CHANGELOG.md` L3: "## 0.1.0 — 2026-09-30 … Initial public release". Tests: `tests/test_roles.py`, 630 lines, 30 test functions (for example `test_runtime_directories_and_secret_files_are_private` L210, `test_env_and_role_values_are_never_executed_or_reexpanded` L229, `test_login_validation_suggests_role` L406). CI runs shellcheck and the tests on Ubuntu and macOS, under bash and zsh (`.github/workflows/ci.yml` L42-46). Licence: MIT, "Copyright (c) 2026 Joseph Magly" (`LICENSE` L1-3). Careful, small, three months old, one author.

**What a role is.** README L3: "Define MCP server sets once and launch Claude Code, Codex, Hermes, or Muse with the set needed for a task." README L55: "Every `*.json` file in the catalog defines a role". The file name is the role name (must match `^[A-Za-z0-9][A-Za-z0-9_-]*$`, `lib/core.sh` L50). The catalog is `${XDG_CONFIG_HOME:-~/.config}/mcp-roles/roles`, or `MCP_ROLES_DIR` (README L26; core.sh L27-35).

**Every field.** One top-level key, `mcpServers`, an object from server name to entry. Entry fields: `type`, `url`, `command`, `args`, `env`, `headers`, and `oauth` (a hint for Hermes only). Validation requires only that each entry has a string `url` or `command` (core.sh L94-98). "Unknown server keys are removed from runtime copies." (README L73; core.sh L118-123). The empty role is legal: `examples/roles/minimal.json` is `{"mcpServers": {}}`. There is no description, no owner, no tool list, no skill list, no prompt, no permission, no limit, no expiry.

**How a role selects servers and tools.** By whole server. There is no per-tool allow or deny list anywhere in the format.

**How the runtime configuration is produced.** A shell wrapper function per provider (`claude-role`, `codex-role`, `hermes-role`, `muse-role`), sourced into the user's shell from an rc block (README L23). No proxy, no daemon.
- Claude: render to a temporary file, launch with `--strict-mcp-config … --mcp-config <file>`, delete the directory on exit (`providers/claude.sh` L16-17, L34). Nothing persistent.
- Codex, Hermes, Muse: a persistent per-role home under `roles-runtime/<role>/`; the base config is copied with its MCP section replaced; selected shared state is symlinked from the main profile (Codex: `auth.json cache history.jsonl … memories … prompts rules skills` — `providers/codex.sh` L9-10; Hermes: `.env SOUL.md auth.json auth.lock skills memories mcp-tokens` — `providers/hermes.sh` L7). The provider is launched with `HOME`, `CODEX_HOME`, `HERMES_HOME` or `XDG_CONFIG_HOME` pointed at that home.

Note what is linked rather than selected: credentials, skills, memories and the persona file. In this tool's own terms identity and skills are constant across roles; only the server set varies. That is the owner's rule, obtained by accident and only for one slot.

**When a role is chosen.** At launch, as the first positional argument (`_mcp_roles_parse`, core.sh L139-159). Never mid-session. README L37 shows `claude-role browser --resume`: a session can be resumed under a different role by relaunching. Codex keeps `sessions` private to each role home (codex.sh L6-7), so there the conversation does not carry across roles.

**Composition and inheritance.** None. One role per launch. `dev.json` and `full.json` repeat the `github`, `context7` and `playwright` entries verbatim.

**Secrets.** "Keep tokens in environment variables rather than role files." (README L73). `${VAR}` is expanded by `jq` from the environment at render time; an unset variable stops the launch and is named (core.sh L111-117). Runtime directories are mode 0700 and files 0600 (README L91; core.sh L162-171). For Claude the rendered copy lives only for the process. For the other three the expanded value is written into a persistent `config.toml`, `config.yaml` or `settings.json`: "Rendered runtime configs can contain expanded credentials; keep runtime directories private and remove them when no longer needed." (`SECURITY.md` L7).

**Permissions.** Orthogonal to the role and coarse. `--yolo` or `MCP_ROLES_BYPASS=1` adds the provider's bypass flag — for Claude, `--dangerously-skip-permissions` (claude.sh L23). "Wrappers use each provider's normal permission behavior by default." (README L43). A role cannot carry a permission setting.

## 2. Table: nine things by five systems

Each cell: the system's word · where stored · when bound · who binds.

| Thing | mcp-roles | Karant | SS Automation | agent-kernel-mcp | Org Brain |
|---|---|---|---|---|---|
| Institutional role | absent | "role … a position (the organization layer)" (CONTEXT L3446); DSL `Role {id, responsibility, filledBy?}` (R6 L220) · DSL source · design time · the designer. Also "seat" as a casting (L3385) | absent (one user, no organisation) | absent | People: role and job role (R8 L107). Platform agents: `agents.role text NOT NULL` + `responsibilities` (schema.sql L8-9) · bus database · at `agentctl join --role` (README L60) · the session, with the owner. **Conflated with identity** (README L65) |
| Task role | absent | "Amanuensis (role, per-act)" (L485); RACI parties; `builder` and `verifier` sub-agents · per act · the launcher | registry `type: developer` under "CORE AGENTS (Primary development roles)" (`.claude/agents/registry.yaml` L11-16); `worker` "accepts: WorkUnit / returns: WorkResult" (`worker.md`) · per spawn · the supervisor | `agentType` argument of `format_prompt` · per call · the caller | claimant and discharger of an obligation (GLOSSARY L98); grader against writer (L108); actor against person of record (L78) · database · per obligation or run · platform code |
| Cognitive role | absent | absent as a term (skills such as `grilling` act as one) | agent `tuple_binding: {slot: Strategy, effect: execute}` (registry L33-35); thinking commands; **Aspects** (concern bundles, see §6) · YAML · per step, "Frame detected → Aspects … activated" (`aspects.yaml` L21) · the model itself | "## Cognitive Profile: ${agentType}" (orchestration.ts L622) · registry or hard-coded defaults (L518-550) · per sub-agent prompt · the caller | absent |
| Capability | conflated with tool availability | three senses (§4) | `capabilities:` string labels on an agent type (registry L19-24), self-declared | `focus` or `capabilities` strings printed into the prompt (L625) | absent for actors; "capability" is only a kind of goal (GLOSSARY L259). Nearest: a calibrated grader (L119) |
| Skill | absent (the skills directory is symlinked through unchanged) | skill; its SKILL.md is a **Charter**, "The rules document that binds every run of a skill" (L682-683) · `.claude/skills` · loaded per run · the harness | skill with `tuple_binding: {slot: Aspects}`; listed per agent type and per Aspect · loaded on trigger | `load_skill` tool (README L12); listed in the profile | a kind of knowledge record (GLOSSARY L276); `.claude/skills`; part of a grader's fingerprint (L119) |
| Tool availability | **"role"** · catalog JSON · launch · the human typing the wrapper | `tools:` front matter (`.claude/agents/builder.md` L4 has `Edit, Write`; `verifier.md` L4 has neither); **Reach**, "declared in advance rather than discovered by trying" (L3392-3393) · per sub-agent · the author of the definition | conflated with skill: "aspects.skills → Strategy selection (WHAT tools available)" (aspects.yaml L8) | absent (prompt text only) | absent as a concept; machine-level only ("Environment update", GLOSSARY L18) |
| Permission | `--safe` / `--yolo`, separate from the role · per launch · the human | "a role is a named set of permissions in the clearance ladder" (L4141); RLS; `record_bodies` "maps a body to a clearance" (L3381) · computed at query | absent | absent | closed action catalogue; the account key "acts with its person's own permissions and no more" (GLOSSARY L53); the limited database login (L88) · at use · `mayDecide` |
| Authority | absent | **Authority**, "Who or what may decide and act" (L4145-4146); **Authority pattern** per decision point, design time (L4153-4169); **licenses** "scoped, expiring, revocable capability grants" (L468); **Sponsor** (L1268) | absent | absent | **Authority record** (GLOSSARY L93); grants for delegate agents (L48). Platform agents hold none of their own: `accountKeyActor` returns the key owner as `person` (`lib/commands/index.mjs` L86-95) |
| Persistent identity | absent; implicitly the OS account, whose `auth.json` every role links | **Identity**, "exists only through BINDINGS — declaration … authentication … attribution" (L3297-3304); **Body**: "identity is never constitutive of the body" (L3370-3371) | absent — an agent is a type | absent | **Platform agent**: "The name is the identity; the Claude session behind it can be replaced." (GLOSSARY L13); `agents` table, "A session operates an agent; the agent outlives its sessions." (schema.sql L18); **Agent identity** = its external accounts (L33); **Agent profile** = its lasting record (L23) |

## 3. What stays and what changes when an agent moves to another task

**mcp-roles.** Stays: the OS user, provider login, skills, memories (all symlinked). Changes: the MCP server set, and for three of four providers the session store. It separates a tool profile from everything else, and has no notion of who is acting.

**Karant.** By definition: identity stays, the body may change ("One agent may occupy many bodies over time and must be the same agent", L3369-3370), the role is "kept distinct" from both (L3368). Capability is never stored: "effective capability is **computed at the point of use** as (the identity's attributes) ∩ (the environment's policies) — and **never stored on the principal**" (L450-452). In practice: the sub-agent definitions change per task (builder, verifier, recon, miner) and carry different tool lists, but they have no identity; and "today five real humans act through one authenticated principal" (L3311-3312). Karant separates the concepts completely and the implementation not at all.

**SS Automation and agent-kernel.** Nothing stays: there is no persistent actor. Everything is profile — agent type, principles, skills, tuple slot, `model_preference` (registry L36). This is the mirror image of Org Brain.

**Org Brain.** Stays: name, role, responsibilities, self-marker, external accounts, agent profile, and the account key "named for the platform agent that uses it" (GLOSSARY L53). Changes: the Claude session (`agent_sessions`, one live per agent, schema.sql L33). Nothing changes per task: there is no per-task tool set, skill set, limit or permission, and the key's reach is the owner's whatever the task. For phase agents and graders the opposite is true and is the best precedent in any of the five: a grader's "version is its fingerprint: a hash of its instructions, the skills and company knowledge it loads, its model and its reasoning effort" (GLOSSARY L119).

**Does any already separate identity from capability profile?** Karant in words; Org Brain separates identity from session and, for graders only, fingerprints a profile; none does both for one actor.

## 4. Vocabulary conflicts across the owner's three projects

**Role — six meanings.**
- Karant, position: "A role is a position (the organization layer)" (L3446).
- Karant, permission set: "_Avoid_: **role** (a role is a named set of permissions in the clearance ladder, `0003`; an actor is the performer, and the two are independent)" (L4141-4142).
- Karant, per act: "**Amanuensis** (role, per-act) … A per-act role, never a standing status" (L485-488).
- SS Automation: an agent type ("Primary development roles", registry L11); agent-kernel prints "**Role**: ${agentProfile.description}" (L624).
- Org Brain, people: organisation and project roles, and a separate "job role" (R8 L107).
- Org Brain, platform agents: free text such as `tester`, `builder`, `video-editor`, also used as a mail address: "`agentctl send --role <role>` … to every agent with that role" (README L71). And a seventh, the Postgres login "role `calibration_price_writer`" (GLOSSARY L88).

**Agent.** Karant: status earned by charter, "_Avoid_: calling anything that runs an 'agent'" (L481). SS: a registry type. Org Brain: "'Agent' alone is ambiguous here: three different things carry the name." (GLOSSARY L11).

**Capability.** Karant business sense: "Something a company must be able to do to fulfil its mission, stated as *what* and never *how*." (L4118-4119). Karant Authorizer sense: "effective capability" meaning what a principal may do (L450) — that is authority, by the report's own D3. Karant routing sense: "CAPABILITY → which unit can do this" (`docs/agents/routing-tables.md` L12). SS: self-declared labels. Org Brain: a kind of goal.

**Skill.** Karant: a run bound by its charter. SS: a methodology that fills the Aspects slot, glossed as "WHAT tools available". Org Brain: a kind of knowledge record.

**Authority.** Karant: "Who or what may decide and act … _Avoid_: permission (that is the RLS layer, and it is about access, not judgement)" (L4145-4150). Org Brain: an **authority record** is "A record that gives someone authority" (L93). Compatible; the two repositories agree here.

**Seat — two meanings inside Karant.** "A branch with its own worktree … The unit of parallel capacity" (L2796-2798). And: "A seat is a CASTING — which person a session is driven by, declared and social." (Body entry, L3385-3386). Org Brain does not use the word.

**Charter — three meanings.** A skill's SKILL.md (L682). What grants agenthood: "granted by **charter** (declared purpose, capabilities, duties)" (L467). In the foundation report, the owner's founding record (REPORT §5, "your charter as owner") and "Platform agents' roles as charters" (REPORT L414).

**Profile — three meanings.** Org Brain: lasting track record (L23). agent-kernel: a type's prompt bundle. The owner's phrase "capability profile": a per-task bundle.

**Oracle.** Already flagged (REPORT L145, L227, L438): Karant's pronounces right or wrong; the owner's recent one builds context.

**Different words, same meaning.**
- Karant Body ≈ Org Brain session (`agent_sessions`) ≈ an mcp-roles runtime home.
- Karant Sponsor, "The human whose confirm a write travels under" (L1268) ≈ Org Brain person of record (`for_user_id`, L78).
- Karant licence ≈ Org Brain grant and expiring account key.
- Karant Authorizer ≈ Org Brain `mayDecide`.
- Karant verifier ≈ SS verifier ≈ Org Brain grader.
- Karant intelligent unit ≈ Org Brain phase agent or subagent ≈ SS agent.
- Karant station ≈ Karant function (its own recorded collision, L4221-4224) ≈ Org Brain phase or step.
- Karant Assignment ≈ an Org Brain bus claim with a lease, minus the contract.

## 5. The central question

**Can a role-specific runtime be assembled per unit of work without changing who the agent is? Yes.** The identity row and its key are untouched; a separate, computed, recorded object is attached to the pairing of (identity, work item).

**Name.** Not "profile" (taken, L23). Not "role" (six meanings). I propose **loadout**: what an identity is equipped with for one work item. Karant's **Reach** stays as the name of its outward part (sources it may consult, acts it may perform).

**Inputs.**
1. The work item: id, declared type, acceptance criterion, due date (REPORT R4).
2. The part the item assigns to this identity: doer, judge, reviewer, requester.
3. The identity's live licences, which come from its institutional role.
4. Environment policy: what this machine and organisation allow at all.

**What is assembled.** Six slots: skills to load; context (a selection of standing records); tool set (MCP servers and a tool allow-list); permission setting (mode, and which key or database login is mounted); limits (spend, time, attempts); engine (model and effort).

**Who assembles.** A rule table in code, keyed by (work type × part), intersected with licences and policy. This is Karant's own rule: "Selection determinism: one task-class, one entry." (`docs/agents/routes.md` L5-6) and "Layers compose restrictively (AND, never OR) under one declared policy source." (CONTEXT L455-456).
- The context builder (the owner's "Oracle") fills the context slot only. It selects knowledge; it never selects tools, permissions or limits.
- The agent does not assemble its own loadout. It may ask for a narrower one. A missing row is a gap to file: "an act with no route is a ROUTE GAP to file, never an improvisation" (routes.md L6-7).
- If the work type is undeclared, a small judgment model may classify it with the narrowest loadout as the safe default (REPORT §10, third slot: "What act is an undeclared request? → The most restrictive").

**What is recorded.** On the pairing, before work starts: identity name, session id (the body), work item id, part, rule-table row and version, the licences that capped it, and a **fingerprint** of the six slots, computed as the grader fingerprint already is (GLOSSARY L119). Every acted-for record then carries the fingerprint and the part beside the fields it has now (actor, person of record, authority, grant). An auditor reads: who, in which part, equipped with what, under whose licence. Karant asks for the same receipt: "Receipts name the route." (routes.md L42).

**What must not be assemblable at run time.**
- Authority. A loadout is an intersection, so it can only narrow.
- Identity, and the sponsor.
- Independence: which identity may take which part (§6).
- The acceptance criterion and any limit upward (REPORT R5).
- The enforcing boundary. Hiding a tool is "can". The bound has to sit where the agent cannot reach it: the key's scope and the database login. Today it does not: an account key "acts with its person's own permissions and no more" (L53), which for the owner is everything.

**What mcp-roles contributes.** Mechanism only, for one slot of six, at launch granularity. Its file format is the provider's own `mcpServers` map and nothing else. Three details are worth copying: render placeholders at launch and fail on an unset variable (core.sh L111-117); strip unknown keys (L118-123); refuse a login for a server outside the selected set (L78-92).

**What the hosting runtime already does without it.** The two flags mcp-roles passes to Claude are Claude Code's own (claude.sh L34). Sub-agent definitions already carry a per-task tool list and model: Karant's `builder.md` L4 and `verifier.md` L4 differ exactly in `Edit, Write`. Skills are already loaded per task from their descriptions. Permission modes and allow-lists are already per session. In the session these notes were written in, the tool that starts a child session states the narrow-only rule outright: its permission mode "Cannot be more permissive than the calling session's mode", and for pre-approved tools "the child never carries a grant its parent lacks". So the runtime has the mechanism and the monotonic rule. It lacks the table, the fingerprint and the record.

## 6. Connections

**Principle-absorbing skills and meta-skills.** A skill is one slot of a loadout and the weakest: "a skill is text a model may ignore" (REPORT §8). So a loadout has two grades of content: skills, context and stance are gradient; tool set, key scope and limits are structural. A rule that must hold belongs in the second group. The meta-skill (principle and incident → procedure, fixture, check) produces what a table row can then require.

**Are Aspects cognitive roles? No.** "Aspects are 'concern bundles' that cross-cut execution dimensions. An Aspect is a SUPERSET of {frames, principles, skills, strategy_bias}." (`.claude/kernel/aspects.yaml` L3-4). Its examples are concerns (`visual_fidelity`, `accessibility`), not stances. The cognitive roles in SS Automation are the agent types with a tuple slot (coder → Strategy; researcher → Constraints, registry L33-35, L58-60) and the thinking commands. An Aspect is closer to a loadout fragment keyed by problem type: "Frame detected → Aspects with matching frame activated → Tuple slots populated" (L21). That is the rule-table idea, eleven months early. Its limits: the model detects the frame and loads the bundle itself, and R3 L137 found the binding field carries no information.

**The Oracle.** One slot. It also needs another name (REPORT L438).

**Jev.** A tool that can occupy a judging step with a safe default. It is not an identity and cannot hold the part of accepter: "A verdict can be wrong and needs no authority. An acceptance closes a transaction" (REPORT §4).

**"The judge is not the doer."** A constraint on two identities in one work item: accepted-by ≠ performed-by, as a database constraint (REPORT R1). Org Brain has it for obligations: "The claimant never discharges its own obligation" (GLOSSARY L98). Karant states it as two sub-agents: "You implement. You do not certify." (`builder.md` L8) and "You did not build any of it, and you must not trust the agent that did." (`verifier.md` L8). But two sub-agents of one parent share one identity and one key. That gives a fresh context, which is cognitive independence. It does not give a second answerable party. Giving the doer a "judge loadout" afterwards satisfies nothing.

## 7. Proposed minimal vocabulary

| # | Thing | Word | One sentence | Keeps | Retires |
|---|---|---|---|---|---|
| 1 | Persistent identity | **Identity** | Who an actor is across sessions: a name and its bindings, never its role, session or equipment. | Org Brain "the name is the identity"; Karant Identity | "Identity is the agent's name and role" (bus README L65) |
| 2 | Institutional role | **Role** | A standing position in the organisation, with responsibilities, that an identity holds for a span. | Karant "a role is a position"; Org Brain `responsibilities` | role as permission set (say "clearance"); role as agent type; mcp-roles's role (say "server set") |
| 3 | Task role | **Part** | What an identity does in one work item: requester, doer, judge or reviewer. | Karant "party"; Org Brain claimant and discharger | "(role, per-act)" |
| 4 | Cognitive role | **Stance** | A way of thinking adopted for one step, such as critic, planner or explorer. | SS thinking commands | "Cognitive Profile"; "mode" (taken twice) |
| 5 | Capability | **Capability** | What an actor has been shown able to do, by a dated test, never by declaration. | Karant admission criteria and seatworthiness; Org Brain calibrated grader | Authorizer's "effective capability" (say "effective authority"); bare "capability" for the business sense (say "business capability") |
| 6 | Skill | **Skill** | A packaged method an actor loads; it advises and cannot bind. | all three | "skills = WHAT tools available" |
| 7 | Tool availability | **Tool set** | The tools loaded for one work item. | Karant Reach, for the declared whole | — |
| 8 | Permission | **Permission** | What a system lets a credential do. | Karant and Org Brain, unchanged | — |
| 9 | Authority | **Authority** | What an identity may decide or do for a named person, held as scoped, expiring, revocable **licences** and computed at use. | Karant licence; Org Brain authority record, grant | "approval level" |

Two derived words: **Loadout** (the fingerprinted bundle computed for one identity on one work item) and **Session** (Karant's Body: where an identity is running now).

Relations:
- An identity HOLDS roles, each for a span (Karant's Assignment, at last realised).
- A role GRANTS licences and so sets the ceiling of authority.
- A work item ASSIGNS a part to an identity, and REFUSES an assignment that breaks independence.
- Capability QUALIFIES an identity for a part.
- A loadout is COMPUTED from (work type, part) ∩ licences ∩ environment policy.
- A loadout SELECTS skills, context, stance, tool set and limits; it NARROWS and never widens.
- Permission ENFORCES what authority and loadout allow.
- A session RUNS one identity under one loadout at a time.
- Every act RECORDS identity, part, loadout fingerprint and licence.

## 8. What I would not adopt

- **mcp-roles's word.** It would be a seventh meaning of "role".
- **mcp-roles as installed.** It writes into shell rc files, keeps expanded secrets in persistent directories for three providers, and offers `--yolo`.
- **Tool hiding as a safety boundary.** `SECURITY.md` L5 says why.
- **Role on the identity row as identity.** Keep the column, as a current assignment.
- **Self-declared capability lists** (SS registry L19-24).
- **A prompt line as the binding** (agent-kernel L624).
- **A model choosing tools or permissions.** The context builder fills one slot.
- **A stored per-agent permission list.** Karant names it an anti-pattern (L462-463).

**Verdict on mcp-roles: borrow from; do not use.** It solves "too many tool descriptions in context" for a person launching command-line agents by hand. It confirms the cheapest mechanism is a rendered config at launch. Everything Org Brain needs beyond that is outside its scope.

## 9. What I did not read

- mcp-roles: test bodies (names only); `install.sh` by grep only; `uninstall.sh` not at all. Commit count is from a shallow clone.
- Earlier notes: REPORT.md sections 4, 5, 8 and part of 10 in full, the rest by outline; R3, R4, R5, R6, R8 by outline and keyword search, not end to end.
- Karant: the named CONTEXT.md entries and their neighbours only; `scripts/agents.mjs` L1-60 (it logs agent runs; it defines no roles); `domain.md` L1-40; `skills-manifest.md` L1-70; the sub-agent files' first 14 lines; no SKILL.md bodies; not `src/lib/dsl/core.ts` (relied on R6).
- SS Automation: `aspects.yaml` L1-80 of 473; `registry.yaml` L1-60 of 697; `worker.md` head; not `AGENT-KERNEL.md`, the domain packs, or `CLAUDE.md` (no such file at the repository root; R3 cites it at L369 for "agents (activation patterns)").
- agent-kernel-mcp: README L1-25 and three ranges of `src/tools/orchestration.ts`; no other source file.
- Org Brain: GLOSSARY L7-110 in full, the rest by keyword; `lib/commands/index.mjs` L60-125; `schema.sql` L1-40; the bus README by keyword; one agent profile head (`mei.md`). **Not found: a file listing the 14 named agents and their roles** — only one profile file exists, and the roster appears to live in the bus database, which I did not query. Not read: `scripts/agentctl.mjs`, `lib/authority.mjs`, `lib/permissions.mjs`, `lib/account-keys.mjs`, the platform database migrations (relied on R8). `.claude/agents` does not exist there.
- The Oracle plan: `/home/user/org-brain-decisions/plan3/REPORT.md` contains no mention of an Oracle. I used the foundation report's lines on it. The Jev plan: read by keyword only (plan3 §6-7 headings and the seven slots in foundation REPORT §10).
- Claims about Claude Code's own features rest on the flags mcp-roles passes, the sub-agent front matter in Karant, and the tool descriptions visible in my own session. I did not consult its documentation.
