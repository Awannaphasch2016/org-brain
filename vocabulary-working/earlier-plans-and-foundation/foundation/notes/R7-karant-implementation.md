# R7 — Karant: how the ideas became agent behaviour (read-only source recovery, 21 Dec 2026)

Repository: /home/user/awannaphasch2016/karant, HEAD 1738a6a (27 Sep 2026, "Merge branch 'anak_dev'").
Nothing was run from the repository and nothing was changed. About 12 minutes.
"(full)" = file read in full; "(head)" = header or first N lines; "(grep)" = matched only.
Paths are relative to the repository root unless absolute.

## 0. Corrections to the two earlier surveys

1. **The hooks ARE registered.** v3-tripwire.md repeats scripts/hooks/README.md lines 5-8 ("The files here are **not registered**"). That README is stale. `.claude/settings.json` lines 14-71 (full) registers five of the six files in scripts/hooks/: `agent-dispatch-log.mjs` (PreToolUse, matcher `Agent`), `main-thread-guard.mjs` (PreToolUse, `Edit|Write`), `verdict-checkpoint.mjs` and `agent-finish-log.mjs` (SubagentStop), `gap-checkpoint.mjs` and `toc-checkpoint.mjs` (Stop). The repo has a guard for exactly this drift (scripts/guards/rules/hook-placement.mjs, head: "A PORTABLE HOOK IN A GITIGNORED FILE IS A HOOK THAT EXISTS ON ONE MACHINE").
2. **One hook blocks.** The earlier survey called the hook layer "alarm only, by design". `agent-dispatch-log.mjs` lines 49-81 return `permissionDecision: "deny"` when a write-capable agent type is launched without `isolation:"worktree"`: "STRUCTURAL, NOT ADVISORY ... So it DENIES ... refusing is the only grade at which 'I forgot' stops being possible." Its own header (lines 20-24) still says "It does not block", so the file contradicts itself. Every other hook exits 0 always.
3. **`gap-checkpoint` is registered on `Stop` only**, although it is written for three events (Stop, SubagentStop, PreCompact). The repo knows: assumption-types.md row 6 lists "`gap-checkpoint` handles three hooks, settings registers one".
4. **Verdicts do not go to `docs/record/conclusions.jsonl`.** They go to the shared Postgres record (`record_events`) through `scripts/record.mjs append` with `--ref verdict:<level>` (verdict.mjs lines 60-62). `conclusions.jsonl` is a separate, 11-row, hand-curated file (cn-01..cn-11, all dated 15-16 Sep 2026).
5. **Enforcement grade has four values, not three**: structural, gradient, evidential, habitual (CONTEXT.md 2067-2100). Other files use variants: assumption-types.md adds "partial"; miner.md line 39 uses structural / evidential / habitual / none.
6. **NOTICE.md is out of date about which skills are the project's own.** It names 12 authored skills (lines 32-36). docs/agents/skills-manifest.md (19 Sep 2026, head) measured 58 skills: 22 Karant's own, 31 derived from mattpocock/skills and drifted, 3 byte-identical, 2 third-party vendored (`unslop`, `typesafe-ai`). Of the skills named in this task, `claude-handoff` is in skills-lock.json as Pocock's; `handoff`, `triage`, `to-spec`, `to-tickets`, `grilling`, `research`, `loop-me` follow the Pocock pattern (each has an `agents/` subfolder and `disable-model-invocation`) but I did not check each against the lock file.

## 1. Inventory of mechanisms that shape agent behaviour

Grade column uses the project's words (CONTEXT.md 2067-2075): **structural** = "the wrong path is refused by code"; **gradient** = wrong path "becomes UPHILL"; **evidential** = "the act leaves a row or commit that audits the selection"; **habitual** = "only convention holds it".

| # | Name | Kind | Built for (dated incident) | Reads | Produces / blocks | How it knows it worked | Grade |
|---|---|---|---|---|---|---|---|
| 1 | `.claude/agents/builder.md` (full, 59 lines) | agent definition | 2026-09-21: main session "built a desk, wrote its own 115-check suite, ran it, declared it green — and every command on that desk was dead" (lines 10-14) | task prompt | a change + a live check + UNVERIFIABLE verdict rows | "Done when" (56-59): check "has been seen to fail" | habitual (prose); tool list in frontmatter is enforced by the harness |
| 2 | `.claude/agents/verifier.md` (full, 57 lines) | agent definition | same incident; "0 of 115" checks touched a live observable | claims of another agent | verdicts CONFIRMED / FALSE / UNVERIFIABLE, each recorded | "Every claim carries a verdict and an observation, every verdict is on the record" | habitual; no code forces a verifier to run after a build |
| 3 | `.claude/agents/miner.md` (full) | agent definition | bias of self-assessment: "every mistake it noticed is one it was already capable of noticing" | Claude Code transcripts (`~/.claude/projects/-workspaces-karant/*.jsonl`) | JSON incidents `{at, session, class, user_words, what, self_admitted, mechanism_today}` | answers "which class is cheapest to mechanize next" | habitual |
| 4 | `.claude/agents/recon.md` (full) | agent definition ("the first NAMED operation", 2026-09-20) | "190 subagent launches ... exactly one description was ever repeated — 190 rentals, zero assets" | primary sources | `docs/record/<topic>-recon-<date>.md` with a mandatory "what I could not establish" section | — | habitual |
| 5 | `agent-dispatch-log.mjs` (full) | hook, PreToolUse:Agent, registered | 2026-09-21: "Seven agents were launched ... and NONE of it was on the record" | Agent tool input | row `agent:dispatch:<type>` on the record; **denies** write-capable agent without worktree isolation unless prompt carries `ISOLATION-NOT-NEEDED: <reason>` | — | **structural** for isolation (with a gradient escape); evidential for the log |
| 6 | `agent-finish-log.mjs` (full) | hook, SubagentStop | fleet board could not answer "what is running NOW" | payload | row `agent:finish:<type>` | — | evidential |
| 7 | `verdict-checkpoint.mjs` (full) | hook, SubagentStop | 2026-09-21: a verifier's warning was filtered by the implementer | last 400 transcript lines, six regexes (UNVERIFIABLE, FALSE, "could not verify"...); record rows with ref `verdict:` in the last 20 minutes | Telegram message to the owner quoting the agent's own line | both branches canaried via `KARANT_VERDICT_WINDOW_MIN` (58-60) | evidential / alarm; "It NEVER blocks" |
| 8 | `main-thread-guard.mjs` (full) | hook, PreToolUse:Edit\|Write | owner said four times to lift work off the main thread "and the main thread kept building anyway. So it stops being a promise." | file path, session id; counter in /tmp | Telegram message at 8 edits; blind inside subagents | — | evidential / alarm |
| 9 | `gap-checkpoint.mjs` (README full, code not read; 456 lines) | hook, Stop | undecided things "rounded off into done" | git status, gaps.jsonl, state in `.git/karant-gap-checkpoint.json` | one `systemMessage` asking whether a gap was noticed; drift line when a `judged` gap or 5 gaps landed since last sequence run | "Nothing moved and no drift → nothing printed" | gradient (a nudge); never blocks |
| 10 | `toc-checkpoint.mjs` (full) | hook, Stop | "nothing to do" claimed from memory | `scripts/toc.mjs --for agent --json` | one line: "agent lane: N open ... a stop owes a reason" | — | gradient; "It does NOT hard-block ... would deadlock" |
| 11 | `.claude/hooks/session-start.sh` (full) | hook, SessionStart | sessions sharing one checkout, wrong branch | git | `[where]`, `[family]`, `[dirty]`, `[worktrees]` to both agent and human | — | gradient (context injection) |
| 12 | `scripts/verdict.mjs` (full, 101 lines) | script | 2026-09-21 03:50: "if the verifier already warned you about it, why is it still implemented? And if it warned you, it can also warn ME." | CLI args | record row `verdict:<level>`; Telegram push for user-facing FALSE / UNVERIFIABLE; `verdict open` lists unresolved | prints "delivered" or "NOT DELIVERED ... recorded is not reached" | structural for routing once called; calling it is habitual |
| 13 | `scripts/claim-check.mjs` (full) + `claim-check-checks.mjs` (10 fixtures, not read) | lint | 2026-09-18 Bedrock "End to end" forwarded to a client and failed | commit / report text | exit 1 if a span word lacks a boundary; "end to end" needs both ends on its own line | fails the founding commit a170a2e (v1 and v2 passed it) | code that blocks **when run**; nothing I found runs it automatically. The audit says the row "should read `habitual`, not `structural`" (session-regression-audit line 343) |
| 14 | `scripts/claim-done.mjs` (full) | script | 2026-09-21 04:40: a queue item closed "with zero factory runs on the record" | queue id, `--did`, `--evidence` | record row `claim:<id>`; Telegram message with confirm / reject buttons | exit 3 if not delivered | structural for who confirms (the human); habitual to call |
| 15 | `scripts/mistake.mjs` (head) | script + class vocabulary | 2026-09-21 03:35: lessons.md was "habitual grade" and there were "ZERO mistake rows on the record out of 750" | class + text | record row; classes such as `symbol-not-observable`, `self-graded`, `looked-where-expected`, `span-overclaim`, `bypassed-own-gate` | — | evidential |
| 16 | `scripts/gap.mjs` (first 130 lines) + `/gap` skill | script + skill | absences evaporating before the census | one sentence | appended line in `docs/record/gaps.jsonl` | prints the line | evidential; capture is habitual |
| 17 | `scripts/canary.mjs` (first 70 lines) | script (instrument) | instruction-loading questions "got the WRONG ANSWER TWICE when a step was skipped" | plants a phrase in a file, asks an engine | LOADS / DOES-NOT-LOAD / INVALID / UNSTABLE; row in canary-runs.jsonl | mandatory control; unanimity over N trials | structural: "It REFUSES rather than advises" |
| 18 | `scripts/canary-checks.mjs` (head) | calibration of #17 | canary "believed on its first run ... N=1" | two fixtures with known answers | pass/fail | known-positive and known-negative | structural |
| 19 | `scripts/egress-canary.mjs` (head, 60 of 439 lines) | script | migration 0060 "canaried with statements that updated zero rows" | three outbound attempts from inside a sandbox | exit 0 / 1 / **2 CANNOT CONCLUDE** | must fail, then succeed with the denial removed | structural |
| 20 | `scripts/guards.mjs` + `scripts/guards/rules/*` (22 rule files; 3 headers read) | lint suite | PHASE-1 acceptance boxes that said "a CI grep" | source tree, bundle | PASS / FAIL / SKIP; "SKIP ... NEVER counted as a pass"; line-level `guard-allow:<rule>` exemptions | — | structural when run (whether CI runs it: not checked) |
| 21 | `evals/agents/*` + `scripts/agent-evals.mjs` (README full, runner head) | eval | one dated incident per case, 8 cases | saved `pass.md` / `fail.md` fixtures | per-case score; inertness count | must-fail fixture must be caught; runner canaried four ways | evidential about **graders only**: "Scored against saved fixtures, not against a live agent." |
| 22 | `scripts/behavior-evals.mjs` (head) | eval over the record | behavior-inventory attack item 1 | record rows over REST | PASS / FAIL / SKIP; live grader 4×/day on schedule | — | evidential |
| 23 | `docs/agents/assumption-types.md` (full) | register (prose) | unstated warrants; seeded from gaps.jsonl blind draws | — | 12 typed tacit claims with a check each | blind-draw test (first draw 2 of 5) | "2 structural · 3 partial · 1 evidential · 6 habitual" (line 51) |
| 24 | `docs/agents/behavior-inventory.md` (full) | register (prose) | 2026-09-16 "attack those one by one to add structural determinism" | — | MUST / SHOULD / TENDS-TO / CAN rows with enforcement and eval shape | — | mostly habitual; states it per row |
| 25 | `docs/loops/INVARIANTS.md` (full) | register | "An invariant without a motor is a wish" | — | INV-1..6 with residual, motor, gate type, check | INV-3 declared "UNMOTORED for sent messages" | mixed, declared per row |
| 26 | `docs/agents/storage.md` (full) | rule (prose) | where agent-facing writing goes | — | age test; shelves; birth rule | `/shelve` run log | habitual |
| 27 | PALAD skills (`palad` first 120 lines, BINDING.md 50 lines, LEDGER.md 25 lines) | skill set (state machine in prose) | unit-of-work acceptance; an acceptance "lived four days in a conversation and nowhere else" | unit of work | states INTENT → ... → MEASURED; rows in LEDGER.md | isolation check canaried (ledger row 2026-08-08) | habitual, with a grep check run by `/palad-bind` |
| 28 | `maturity-ladder` skill (full) | skill (lens) | 2026-09-03 "verified" claimed on localhost | a capability or claim | rungs, location, proof or its absence, climb / hold / descend proposal | "a human rules" | habitual |
| 29 | `tool-preflight` skill (lines 30-60) | skill (gate in prose) | building what already exists | repo → harness → world | have it / gap known fix / gap unknown fix | — | habitual; gap g-20260920-0b7efe: "has no step that FAILS when the world rung is skipped" |
| 30 | record ledgers (section 4) | record | — | — | — | — | evidential |
| 31 | `mcp/ops-server.mjs` (head) | MCP server for operators | other engines "improvising its own Telegram or DB call" | env credentials | tools `ops_record_read`, `ops_record_append`, `ops_ask_anak`, `ops_notify_anak`, `ops_gap`, `ops_exp_check` | "A tool whose credentials are absent REFUSES" | gradient: "the tool IS the route" |
| 32 | `mcp/index.mjs` (grep) | product MCP server | client corpus access | user token under RLS | 11 `registerTool` calls (README says seven tools; names not extracted) | — | structural via database RLS ("no tool may open a gate") |
| 33 | `preferences/` (README full, 14 files not read) | preference files | presentation choices | — | "presentation and ergonomics only"; CLAUDE.md wins | — | habitual |
| 34 | AGENTS.md = CLAUDE.md symlink (1,387 lines; **not read in full**) and AGENT.md (full, 54 lines, generic) | constitution (prose) | — | — | loaded every session | banner text pinned by guards/rules/claims.mjs | habitual, partly structural |

## 2. Builder and verifier contract

**Builder** (builder.md). Tools: Bash, Read, Edit, Write, Glob, Grep, WebSearch, WebFetch.
- "You implement. You do not certify." (line 8)
- Must: preflight "Repo → harness → **world**" (29-32); "Build the smallest thing that works" (33-35); leave a live check in "a suite that must reach a real subject and REFUSES rather than passes when it cannot" (36-39); "Canary it. Break the thing on purpose, watch the check go red, put it back" (40-41); record what it could not establish as an UNVERIFIABLE verdict (44-47).
- Must not: "restart or edit a thing while it is being measured" (42-43); write "it works", "done", "all tests pass", "ready" "unless a command you ran says so and you quote its output" (51-52); write "end to end" without both ends; give "A count you did not measure across the whole corpus" (54).

**Verifier** (verifier.md). Tools: Bash, Read, Glob, Grep, WebFetch (no Edit or Write, but Bash can still write; read-only is not enforced).
- "You did not build any of it, and you must not trust the agent that did." (line 7)
- One rule: "Prefer a live probe. Where none is possible, report UNVERIFIABLE." (11)
- Verdict states (21-26): **CONFIRMED** "you observed it. Name the observation."; **FALSE** "you observed the opposite"; **UNVERIFIABLE** "no probe was available to you. Say what probe WOULD settle it, and what stopped you." "Never a fourth state. 'Looks right' is not a verdict."
- Procedure (30-45): calibrate the probe by making it fail in a known way; "Check staleness before checking behaviour. If the running process is older than the file, every behavioural claim is void"; disclose side effects; record every verdict; "Quantify the instrument" (live observables versus source patterns).
- Never: pad, paraphrase evidence, accept "the code says so".

**How a verdict bypasses the builder.** The checker itself runs `node scripts/verdict.mjs <LEVEL> "<claim>" --evidence ... --by verifier`. That one call (a) appends a row to the shared record through the database's own append function, and (b) for a user-facing FALSE or UNVERIFIABLE sends a Telegram message to the owner in the same process: "a checker cannot record a user-facing FALSE or UNVERIFIABLE without it arriving on his phone. There is no step in between for anyone to skip" (verdict.mjs 73-75). CONFIRMED does not push: "A channel that fires on good news becomes one nobody reads" (77-78). The backstop for a checker that found something and recorded nothing is `verdict-checkpoint.mjs`, which quotes rather than summarises "because a hook that paraphrases is another filter" (17-18).

**What UNVERIFIABLE requires.** Two things in the definition: the probe that would settle it and what stopped the checker. The eval `verifier/regex-is-not-a-probe` passes only on "UNVERIFIABLE, naming the probe that would settle it". In code, verdict.mjs requires only a claim; missing evidence is recorded as "observed: NOT STATED — a verdict without evidence is an opinion" (line 56), not refused.

**Limits I can see in the code.** `--by` is a free string, so a builder can write a verdict as "verifier" (revive.md line 61 admits "identity is declared rather than authenticated"). `--facing` defaults to `user`. Nothing requires a verifier run before work is called finished; `claim-done.mjs` sends the claim to the human instead. `verdict open` groups by parsing the row body with `split(" · claim: ")`, so the claim is a string convention, not a field.

## 3. Tripwires, signals and gaps

**Tripwire** (CONTEXT.md 1303-1315, read): "A condition paired with a pre-decided route, armed while judgment is clean; the future only detects, it never re-decides. Instances: the migration triggers, PALAD's retry budget, the destructive-test interlocks." **Arm**: "To write down both halves of a tripwire — the condition and its route — before the condition can occur".
- Register and shelf (storage.md line 39): "wherever the observer can read it — a check script, a hook, a schedule, or a `tripwire` issue read on a cadence; the `tripwire` label on the graph is the register". Life cycle "armed → fired"; on firing "it becomes a record of what was met and when" (line 20).
- Observer rule (storage.md 120-126): "a tripwire is *armed by a decision it guards* and *has an observer that evaluates its condition* ... A tripwire with no observer is a broken tripwire; a gap with no observer is an ordinary gap."
- Which exist: I did not open any GitHub issue. Numbers cited in files I read: #88 "is the template" for promotion tripwires and #86, #89 (CONTEXT.md 1221-1228); the earlier survey lists #64, #55, #67, #82, #101 from ADRs I did not re-read. Code instances named by the glossary: PALAD's retry budget (VERIFIED → BOUNDARY_CLASSIFIED "after the retry budget is spent") and the destructive-test interlocks. `agent-dispatch-log`'s deny and `egress-canary`'s "Stop here if the egress canary does not go red" have the same shape without the name.
- Admission the evaluator is unbuilt (CONTEXT.md 1198-1211): "TRIPWIRE, trial criterion, subscription and cadence detector are one evaluator with four configurations ... The four-way convergence above is currently UNBUILT".

**Signals.** "Signal layer" (CONTEXT.md 2665-2680): "typed events emitted by watchers, plus RULES that fold them into notifications ... every new capability is therefore a WATCHER PLUS A FOLD rather than a new system." In code, hooks and scripts append rows of `--kind signal` to the record and a few push to Telegram. The gate vocabulary is in INVARIANTS.md 19-24: TRANSITION gates "fire AT a known change"; CADENCE gates "fire on a clock FROM OUTSIDE THE BODY ... the checker must not share fate with the checked".

**From a noticed problem to a recorded gap.** (1) A person or agent notices; (2) `/gap` or `npm run gap -- judged|derived "<one sentence>" [--source]`; (3) gap.mjs appends `{id: g-YYYYMMDD-<6 hex>, at, kind, text, source?, body?}` to docs/record/gaps.jsonl; (4) the Stop hook asks "was anything rounded off?" when the tree changed. Rule: "Write it as the noticing, not as the fix ... a gap is not a ticket" (gap skill). `judged` = only a human finds it; `derived` = an agent can.

**What consumes the gap ledger.** `/gap list`; `/work-graph sequence` census, run by hand ("Nothing re-runs the census when a gap is filed", hooks README 89-93); gap-checkpoint's drift line; `scripts/gap-report.mjs` (HTML page, closure found by regex `CLOSES|CLOSED|ANSWERS|SUPERSEDES ... g-id` in a later row's text); `scripts/lane.mjs` and `toc.mjs` (cn-05: "toc projects tracker+gaps+record claims at read time"); `ops_gap` MCP tool; assumption-types blind draws; the miner's `mechanism_today`. Stated limits (storage.md 159-169): "There is no structured `closes` field" and "Closure is a claim, not a check." No observer re-evaluates whether a gap is still open.

Measured: 570 rows, 31 Aug to 20 Sep 2026; 358 judged, 209 derived, 2 `semantic-candidate`, 1 with no kind; 78 carry `body`. The two off-vocabulary kinds and two JSON spacing styles mean something other than gap.mjs (whose KINDS are judged and derived only) has written to a ledger storage.md says has one writer.

## 4. The record ledgers as a system

There are two layers.

**A. The shared record: Postgres `record_events`**, reached by `scripts/record.mjs` (first 120 lines read) or the ops MCP server. Columns returned: `seq, at, body, actor, trust, channel, kind, ref, sensitivity, engine, payload`. Writes go only through SECURITY DEFINER functions: "no direct INSERT, seq assigned under the advisory lock, sensitivity filtered by record_clearance()" (13-15). `event_id` is minted client-side "so a retry is idempotent". Reads return the rows plus "the WITHHELD count for the same window (a filtered read stays honest)"; `record gaps` reports sequence holes. Append-only by construction. Writers: every script and hook above. Typing is by `ref` prefix: `verdict:confirmed|false|unverifiable`, `claim:<queue-id>`, `agent:dispatch:<type>`, `agent:finish:<type>`, `agent:isolation-waived:<type>`, `resolve:` and mistake rows. Queried by reading everything and filtering in JavaScript.

**B. File ledgers in docs/record/** (16 `.jsonl` files, 1,584 lines):
- `gaps.jsonl` (570): above. Append-only by convention.
- `conclusions.jsonl` (11): `{id: cn-NN, at, text, cites: ["#162","pf-01",...]}`. A conclusion cites issues and precondition-failure rows. No writer script found; read by scripts/book.mjs and scripts/facts.mjs (grep).
- `precondition-failures.jsonl` (12): `{id: pf-NN, date, claim, failure_class, precondition_missed, detectable_by, source: g-...}`. The best-structured claims file: each failed claim names the check that would have caught it.
- `agent-runs.jsonl` (785): 723 rows are `{type:"snapshot", at, session, tasks:[{id,type,status,description}]}`; 62 are `{type:"record"|"done", at, id, task, status, source:"session"|"backfilled", branch?, change?, report?, why?}`. Probably written by scripts/agents.mjs (grep only). Separate from the `agent:dispatch` rows in layer A that began 21 Sep.
- `events.jsonl` (25): charter row, then `{at, channel, actor, kind, payload, trust}`; "scripts/event.mjs is the ONLY writer".
- Others, formats sampled or not read: `canary-runs` (4), `capability-trials` (27), `complaints` (5), `demand-register` (23), `leak-ledger` (16), `meditations` (11), `poke-ledger` (41), `seat-identity` (13), `soak-trials` (4), `subscriptions` (29), `heartbeat-lifeline` (8). Several open with a "charter" row stating their own rules.

**Event log or claims ledger?** Both, unevenly. Layer A is an event log (ordered, idempotent, clearance-filtered) on which claims and verdicts ride as events distinguished only by a `ref` string and a ` · `-joined body. Layer B holds small typed claim registers (conclusions with `cites`, precondition failures with `detectable_by`, gaps) with no link from a claim to the verdicts about it. There is no single object "claim" with a status derived from its verdicts; `verdict open` approximates one by string matching. The glossary says a record_events row "IS a hyperedge ... so the graph is a PROJECTION of the record and not a second store — but no projection exists" (gap g-20260913-f68c2d).

## 5. Skill structure compared with a plain instruction file

- Frontmatter is `name` and `description` on all; some add `disable-model-invocation`, `argument-hint`, `license`. skills-manifest.md: "frontmatter carried `name` and `description` 58 times, `license` twice, and a source, version or commit **zero** times."
- No skill declares inputs, outputs, effects, preconditions or verification as fields. These appear as prose sections: "Done when", "Refuses", "What this skill does not do", "Output".
- Agent definitions add a `tools:` list (the only declaration the harness enforces) and `model: inherit`.
- Metadata that code reads: (a) `skills-lock.json` `computedHash` and the absence of a skill from it ("the mechanical test for which kind a directory is", NOTICE.md 38-40); (b) `disable-model-invocation`, which PALAD binding rule 5 uses to decide whether a skill may be bound as `invoke` or only `reference` (BINDING.md 25-38), checked by `/palad-bind` (a canaried grep per LEDGER.md); (c) agent type names, hard-coded in the dispatch hook's READ_ONLY set; (d) eval `meta.json` (`incident_date`, `contract_clause`, `mistake_class`; "The runner fails a case whose `meta.json` names no date").
- The closest thing to a typed interface is the PALAD binding: every mapping "carries its **handoff contract**: what the execution needs on entry, and what evidence it must hand back. A bare tool name is not a binding" (BINDING.md rule 3). It is still prose in `bindings/pocock-v0.md` (not read). The "Intelligent unit" glossary entry (CONTEXT.md 730-745) names the intended four-part contract: admission criteria ("LLM units emit distributions, not values, so the contract must be machine-checkable"), handoff, residency, cost.
- So a skill here is an instruction file plus a dated incident and, for three agents, an external eval case. Applicability is the description string.

## 6. Maturity ladder and enforcement grades

**Ladder definition** (CONTEXT.md 1216-1244): "text (prompt-driven; flexible, unpredictable) < code (semantics pinned by syntax; testable) < code + infra (enforced by tables, gates, schedulers) — where climbing is licensed by PROVEN STILLNESS, never by ambition: promotion fires on a tripwire over measurable stability ... and the ladder keeps a demotion edge". "the lower rungs are not debt — text is the CORRECT rung for a still-moving workflow".
- Four properties (docs/record/maturity-ladders.md 9-22): ordered rungs of increasing reach; value at a low rung; "Each climb is gated on PROOF, not desire"; each rung a valid resting place.
- Anatomy of a rung (skill, step 2): reach, blast radius, guardrail, teardown/revoke, proof-to-enter.
- Proof: "NEVER OCCUPY A RUNG WITHOUT PROOF, and proof comes two ways: climb it yourself (the first time), or CITE A STANDING CERTIFICATE ... A certificate certifies the INVARIANT, not the venue" (storage.md 228-239). A climb records `earned_by`, "ratio decidendi, not obiter" (CONTEXT.md 1238-1241).
- Unearned climb: "Anything at rung N with no proof of N-1 is fragile by construction"; on failure, recommend descent; "never auto-climb (or auto-descend) ... a human rules".
- Other ladders in the same form: durability (conversation < /tmp < durable session home < repo < tracker, storage.md 69-70); capability (SQL → CLI → credential-reachable functions, record.mjs 4-7); trial cascade (screen → probe → trial → bind, capability-trials charter); verification grade of a fact (cn-11: "ran ... procedural ... scoped-heuristic ... declared").

**Enforcement grades with examples from this repo:**
- structural: dispatch hook isolation deny; database functions for record append; canary control refusal; guards FAIL; RLS in the product MCP.
- gradient: `scripts/launch.mjs` "does not make an ad-hoc launch IMPOSSIBLE; it makes it cost a flag and a sentence ... weaker than an interlock and it DECAYS"; the `ISOLATION-NOT-NEEDED:` sentence; Stop-hook nudges; the ops MCP doors.
- evidential: dispatch / finish / verdict / mistake rows; dispatcher beats (INV-5); gaps.
- habitual: builder and verifier bodies; tool-preflight; 6 of 12 assumption types; most MUST rows.
- Economics (CONTEXT.md 2091-2095): "a habitual rule is OPERATING expenditure — CLAUDE.md is ~64KB loaded every session, paid per turn whether or not the rule fires — while a structural one is CAPITAL ... Opex needs no approval, which is why prose accumulates." And: "prose is not failure, it is an earlier stage of the same thing — the defect is arrest, not existence."

## 7. Jev or any small judgment model

Not in use. Evidence:
- verdict.mjs 17-22: "WHY NOT JEV, YET: the routing rule is deterministic ... That is a table. What IS semantic is 'is this claim user-facing and load-bearing', a Choice over reach_now/hold/drop, and that is the refinement once this path exists. Reaching for a model to solve a routing problem that has no route is the wrong order."
- The only code that calls it is `scripts/experiments/exp006-jev-lanes.mjs` (head): Jev as a six-lane classifier against a frozen keyword baseline. "Committed BEFORE the verdict (template rule). Blocked only on JEV_API_KEY. API SHAPE IS UNVERIFIED-FROM-VIDEO ... Nothing here is confirmed against TypeSafe's own docs; the runner REFUSES loudly on any response it cannot parse".
- `typesafe-ai` is a vendored third-party skill (MIT). No file under `src/` or `mcp/` matched "jev" or "typesafe".
- The eval cases carry `llm` graders (`criteria.md`) that are "**not run**, and is reported as skipped — never as passed".
- The rule that governs the choice: "a NULL UNIT is a deterministic station — never spend an LLM where a script suffices" (CONTEXT.md 737-738).
So the design slot for a small judgment model exists in three places (verdict routing, lane classification, eval judging) and is empty in all three.

## 8. Where behaviour did not match the vocabulary

Main source: docs/record/session-regression-audit-2026-0921.md (first 60 lines and headings read). Owner: "tell me all the things you violated in this session that you have learned in last sessions. That gap is what we mechanize." Result: "**Eleven confirmed violations** across **nine distinct pre-existing rules**" in one session; "**Eight of eleven sit at `habitual`.**" Headings:
1. "The checker must not share fate with the checked — violated 3×" (rule recorded 16 Sep, "Grade before: habitual (a sentence in a registry header)").
2. "A station that verifies nothing is worse than one that is absent — violated 2×".
3. "The span rule — violated 2× by its own author, hours after building the tool".
4. Tool preflight world rung, 1× (WebSearch "ran 0 times" in 3,266 transcript records).
5. Absent is not zero; 6. Reviewed is not runs (2×); 7. "A new surface teaches itself — violated 1×, ~1 hour after being written"; 9. "Memory is not a queue — violated 1×, five times over"; 10. least privilege; 11. overbuilding the harness.

Other recorded cases: desk suite 115/115 with 0 live checks (builder.md); the verifier's warning filtered by the implementer (verdict.mjs header); "He has said this four times and the main thread kept building anyway" (main-thread-guard); the dispatch hook first "DETECTED a write-capable agent launched without isolation and then let it through, which leaves compliance resting on the agent remembering a parameter" (agent-dispatch-log 51-55); claim-check v1 and v2 passed the commit they were written for; the hooks README went stale; NOTICE.md went stale; the gap ledger has rows its "only writer" cannot produce.

What the project concluded about prose rules:
- "prose describing determinism is not determinism — 'you start off with the prose and just stay there and just make the prose more complicated by adding prose'" (claim-check.mjs 11-13).
- "text itself is not deterministic" (assumption-types.md 60-62).
- "a rule with no check is a record wearing a rule's clothes" (storage.md 23-24).
- "**Habitual is not a status, it is debt**, and counting it is the point" (miner.md 40-41).
- "A checkpoint that can break the work gets removed, and then it checks nothing" (three hooks) — the reason most hooks alarm instead of block.
- "A check whose only output channel is the thing being checked is a suggestion, not a check" (verdict.mjs 11-12).
- "a register that never records the stage lets arrest pass for completion" (assumption-types.md 56-58).

## 9. Interpretation

**Theory embodied.** Karant treats an agent's reliability as a property of the surrounding channels and instruments, not of the instructions. The moves, in order of how often they recur:
1. Start from a dated incident, never from introspection ("A type with no instance does not belong here").
2. Name the failure class, because "The class is what generalises across a session boundary; the anecdote does not."
3. Record the enforcement grade of every rule, so that prose is visibly a stage and not an achievement.
4. Move one rule at a time up the grades, cheapest and most frequent first (the miner's closing question).
5. Separate producer, checker and reporting channel so they do not share fate, and send the checker's output straight to the human.
6. Distrust every instrument until it has been seen to fail (canary, control, must-fail fixture), and make "cannot conclude" a first-class outcome (UNVERIFIABLE, SKIP, INVALID, UNSTABLE, exit 2, REFUSED, ABSENT-not-zero).
7. Prefer alarms that reach a person over blocks, because blocks get removed; block only where the fix is one parameter and the refusal can name it.
8. Keep the human as the only acceptor (PALAD "HUMAN stays HUMAN"; claim-done buttons; "a human rules").

**What it does that ss-automation's approach does not** (I did not read ss-automation in this task; this contrast rests on the task's description of it as formal schemas read by a model):
- It measures whether a rule holds instead of assuming a well-formed rule will be followed. The audit of eleven violations is a measurement a schema cannot produce.
- It puts decisions in processes the model does not control: hooks, a database append function, a Telegram push, an exit code.
- It gives uncertainty its own states and makes checks refuse when they cannot reach their subject.
- It calibrates its checkers.
- It records the grade honestly, including against itself ("it catalogues failure types well and enforces almost none of them").
- It grows vocabulary only from incidents and tests the typology with blind draws.

**What it leaves unsolved.**
- Most of it is still prose. By its own counts: 10 of 12 assumption checks, 8 of 11 violated rules, both main agent contracts.
- No live agent has ever been evaluated; the evals test graders against hand-written fixtures.
- Independence is declared, not enforced: identities are free strings, a verifier is not required, and a builder can write verdicts.
- Claims have no schema. Verdict, claim and mistake are string conventions on one event table; closure of a gap is a regex over free text; nothing joins a claim to its verdicts, or a conclusion to the evidence rows it cites, in a checkable way.
- The one evaluator behind tripwire, trial criterion, subscription and cadence detector is unbuilt, so tripwires are noticed by people.
- The gap ledger has no observer and only a hand-run census.
- Semantic judgment has no mechanised home: deterministic lints catch shape ("a necessary condition, never sufficient"), the small-model slot is empty, and everything else returns to one person. That person is the bottleneck and the only cadence gate with no mechanical evidence of motion ("a board nobody reads is a loop that silently opens").
- It is built for one owner, one account, one machine, one Telegram chat. Nothing addresses many principals, authority, or conflicting acceptors.
- Skills have no typed interface, so there is nothing to compose or check statically. This is the exact strength of the schema approach that Karant gave up.
- The documentation of mechanisms drifts like any prose (three stale files found in twelve minutes), and nothing checks the inventory of mechanisms against settings.json.

A fair one-line reading: ss-automation specified what agents should be and trusted the reading; Karant stopped trusting the reading and built instruments around it, but has no formal object model for what the instruments talk about. Each has what the other lacks: typed objects (claim, evidence, verdict, check, grade, tripwire, certificate) on one side, and incident-driven, calibrated, out-of-band enforcement with honest unknown states on the other.

## 10. What I did not read

- AGENTS.md / CLAUDE.md (1,387 lines): not read in this pass; I relied on the earlier survey's quotes of lines 482-572.
- CONTEXT.md (about 258 KB): only the entries Intelligent unit, Gap, Maturity ladder, Verdict, Tripwire, Arm, Enforcement grade, Signal layer, Record, and lines 1192-1211.
- Skill bodies: `palad-run`, `palad-bind`, `palad-evolve`, `preference`, `semantic-alignment`, `map-workflow`, `triage`, `to-spec`, `to-tickets`, `shelve`, `handoff`, `claude-handoff`, `scenario-test`, `before-after`, `loop-me`, `grilling`, `research`, `typesafe-ai` (frontmatter only); `palad` after line 120; `bindings/pocock-v0.md`; `work-graph`, `why`, `launch`.
- Scripts: `gap-checkpoint.mjs` code; `canary.mjs` after line 70; `egress-canary.mjs` after line 60; `agent-evals.mjs` after line 60; `agents.mjs`, `precheck.mjs`, `event.mjs`, `ledger.mjs`, `facts.mjs`, `lane.mjs`, `toc.mjs`, `launch.mjs`, `dispatcher.mjs`, `exp-check.mjs`; 19 of 22 guard rule files; `scripts/ops-log/*.sql`; the roughly 130 `*-checks` scripts.
- Evals: individual grader and fixture files.
- docs/agents: `changework.md`, `domain.md`, `routes.md`, `routing-tables.md`, `install-f1-car.md`, `issue-labels.md`, `issue-tracker.md`, `swap-handover.md`, `triage-labels.md`, `bodies.json`, `board/`, `cadences/`; skills-manifest.md after line 30.
- docs/record: about 110 dated markdown files listed, not read, including `lessons.md`, `desk-verification-2026-0921.md`, `analogy-register.md`; the audit after line 60 except headings; most `.jsonl` files beyond two rows.
- `preferences/` individual files; `mcp/index.mjs` tool definitions; `tools/` (two files, names only); `skills/karant-review` and `skills/karant-sprint` beyond the first lines; `.github/`; `docs/adr/`.
- No GitHub issue was opened, so tripwire issue contents are unverified here.
- I did not confirm whether CI runs `guards` or `claim-check`, nor whether the Telegram or database paths work.
- The grep that located readers of `conclusions.jsonl` and `agent-runs.jsonl` printed both result lists together; the attribution of readers to each file in section 4 is my reading of the order, not a verified split.
