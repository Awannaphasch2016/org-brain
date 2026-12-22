# R5 — Karant "shared language" (CONTEXT.md lines 1–2765) — source recovery

Source: `/home/user/awannaphasch2016/karant/CONTEXT.md` (4,298 lines, "Karant — shared language").
All `L…` references are CONTEXT.md line numbers unless a file is named. Read-only; nothing run from the repository.

## 0. Coverage — what was and was not read

Read in full:
- CONTEXT.md L1–2769 (every line).
- docs/adr/0001, 0002, 0003, 0004; AGENT.md; docs/agents/assumption-types.md; docs/agents/storage.md; docs/loops/INVARIANTS.md.
- CLAUDE.md (1,387 lines; AGENTS.md is byte-identical — `cmp` confirmed). Its text reached me whole, but without line numbers, so CLAUDE.md citations below are by section name, not line.

Read only as targeted excerpts (because the change vocabulary turned out to live past L2765):
- CONTEXT.md L2955–2996 (Age test, Record, Standing rule, Procedure, Working note, Shelf), L3055–3165 (Occurrence, Event, Touch, Drift, Self-heal, Cadence, Trigger, Lever), L3391–3424 (Reach), L3512–3550 (Standing and occurring), L3605–3628 (Semantic conformance), L4137–4152 (Actor, Authority).
- A grep of every bold headword in the whole file (used for the table in §6).

NOT read: CONTEXT.md L2770–2954, 2997–3054, 3166–3390, 3425–3511, 3551–3604, 3629–4136, 4153–4298 (Branches, most of Writing for agents, Agent psychology, most of Objects/acts/instruments, Briefs and pages, Addressing, The acceptance loop, The organization layer, The factory, The DSL). Section 6 marks which answers depend on headwords I saw only in the grep.

Important correction to the brief: **the core change words (Occurrence, Event, Record, Trigger, Cadence, Standing-and-occurring) are NOT in "Time and change" (L1275–1391). They are at L2955–3160 and L3512–3550.** "Time and change" itself holds Transition, As-of, Stale, Tripwire, Arm, Migration trigger, Dogfood, Coupling taxonomy, Integration event, Phase coupling.

Searched whole file for `empire`, `court`, `committee`: zero hits. Zero hits also for "possibility space", "interpretation", "proposed action".

---

## 1. How an entry is built, and the rules for adding a word

### The entry shape (L11–58)
An entry is a bold headword, a definition body, then optional italic markers. The file classifies its own markers into four classes (L43–50), "each exists because a distinct failure actually bit":

| Class | Markers | Question answered |
|---|---|---|
| **Identity** | the definition body | "what the term is" |
| **Boundary** | `_Avoid_`, `_Collision_` | "what it is not, locally" |
| **Ancestry** | `_Provenance_`, `_Tradition_`, `_Where we depart_`, `_Not a departure_` | "its relation to the outside" |
| **Embodiment** | `_Realization_` | "what carries it today, and may stop" |

Plus `_Note_`, "deliberately unclassed. A catch-all is where a taxonomy goes to die" (L52–53), and dated `_Amended YYYY-MM-DD_` / `_Amendment (…ratified…)_` paragraphs inside the body (e.g. L230, L293, L1234, L1284, L1801).

- `_Provenance_` takes one of three values (L11–13): `borrowed` (naming the field), `narrowed` (borrowed with the restriction stated), `coined` ("no counterpart exists"). In practice also `adopted` (quoted verbatim from a teammate's code, L917) and `extended`.
- `_Tradition_` "may carry the DERIVATION CHAIN, not just the endpoint" (L26–30) so "a later reasoning agent [can] re-walk the derivation instead of re-trusting the result."
- `_Realization_` holds "merely current structure … where it can be edited without re-deciding the term" (L37–39).

### The rules
1. **Borrow whole or coin** (L13–17): "borrow a word and its definition, or coin a new one — never borrow a word and redefine it. A borrowed word carrying a local meaning is worse than an invented one, because the reader applies the textbook meaning and is silently wrong."
2. **A borrowed term is a guardrail** (L19–25): "this file is loaded every session, so the word chosen decides which body of prior knowledge a reader — model included — reasons with." Partial borrows must name `_Tradition_` and `_Where we depart_`, because "gaps get completed from the source domain anyway, silently."
3. **Concretize only what is constitutive** (L32–41): "Concretize when the concrete thing is constitutive; generalize when it is merely current." The test is the age test: "what would make this untrue?" Example: "*Gate* is a `run_gates` row because authority enforced by a table with no escape clause is what the word means … *Event* is not a `run_events` row, because events stored elsewhere would still be events."
4. **Markers are optional forever** (L55–58): "Written when discovered, never to complete a row. A departure written to fill a slot is worse than an absent one."
5. **State a departure at the altitude of the tradition named** (L76–79).
6. **Change only when significant** (L86–87): "an entry changes when the change is **significant and beneficial**, never to tidy." Entries are amended via `/semantic-alignment`, "never silently rewritten" (storage.md §2 shelf table).
7. **One home per definition** (L6–9): product terms live elsewhere; "A term whose full definition has an authoritative home gets one line here plus the pointer."
8. **A term must be earned by instances** — stated at L1223–1224 ("The genus earned its term by its own rule: five rungs-climbs in one day, each an instance") and shown by recorded refusals: *cycle-analysis* refused as "vocabulary about vocabulary", *vibe coding* refused as a borrow contradicted by behaviour (L843–849); a name for the suspect closure "offered and NOT taken" (L1646–1647).
9. **Two registers rule** (L542–558): RPG words name work, racing words name time and capacity; "a term lives in ONE family unless it genuinely sits at the intersection."
10. **Captured open** (L1110–1126): an entry may be admitted before the concept is finished, "marked so in its first line", to keep a loop open.
11. Naming is ratified by a person ("Naming ratified 2026-08-29", L4; "name ruled by Anak the same day", L457).

### What the format achieves that a plain glossary does not
- It controls **which prior knowledge a reader imports**, and blocks the wrong inference explicitly — the glossary is treated as configuration of the reasoner (see **Priming**, L1128–1154: "curating vocabulary IS configuring the substrate the collaborator thinks in").
- It separates **meaning from implementation**, so code can move without re-deciding the word.
- It records **why each word was chosen and rejected alternatives** (`_Avoid_` with the reason), which prevents synonym drift ("one thing wearing five names", L1203).
- It makes the glossary a **measurement**: "The departures are the measurement … the shape of this file over time is a reading on issue #67" (L89–93) — whether Karant still follows an outside standard or does work of its own.
- It is a **ratchet** (L2398–2424): "this glossary is the ratchet's tooth-rack; the mint ritual is its pawl-click" — gains become floors because the file is loaded every session.
- It is honest about being unfinished: "This file is a current state, not a final one" (L81); the marker schema is an "Open, seeded 2026-08-23" block with a stated closing condition (L60–74).

---

## 2. Terms defined in L1–2765, by section

Key: **B** borrowed (field) · **N** narrowed · **C** coined · **A** adopted from teammate's code · **—** unmarked (older entry).

### "The graph" (L95–185)
| Term | L | One-line definition (source's words) | Prov. |
|---|---|---|---|
| Work graph | 97 | "The shared dependency graph of issues, edges, and label-state … the objective coordination substrate both humans and agents read and write" | — |
| Edge | 103 | "A directed, human-confirmed dependency between two issues … Inferred dependencies are advisory prose, never edges" | — |
| Substrate | 109 | "The tracker product the work graph lives on — GitHub Issues today, movable" | — |
| Seam | 114 | "A boundary you can substitute across without editing on this side. The test is substitution, never cohesion and never placement" | — |
| Layer | 124 | "A stratum in a global ordering … membership is exclusive and dependencies run one way" | — |
| Mode | 131 | "One named procedure of a skill, chosen by its planner … a participant is never 'in' one" | — |
| Frontier | 137 | "The computed answer to 'what now': open issues whose blockers are all closed, split by whose move is next" | — |
| Leverage | 143 | "The property of an issue whose closing unblocks the longest downstream chain" (hard edges stored, soft edges inferred, never stored) | — |
| Explicit state | 150 | "State is always stored, never implied by absence — a missing label is a detectable violation, not a meaning" | — |
| Objective / personal boundary | 157 | "The work graph stores only facts everyone shares …; priority is personal input feeding computed views, never a stored fact" | — |
| Shared view | 162 | page in two halves; "Any published copy is a **cache** … never a source; if it and the records disagree the records win" | — |
| Owner's desk | 171 | "open proposals whose only gate is the owner's decision" | — |
| Single-owner phase | 175 | "one human owns every graph change"; ends "when the stabilization tripwires fire" | — |
| Label state, person-verbs | 181 | pointer to `docs/agents/issue-labels.md` | — |

### "Priority and motion" (L186–1245)
| Term | L | One-line definition | Prov. |
|---|---|---|---|
| Move | 191 | "The next physical action on an item"; closed catalogue DO · DRAFT · UNBLOCK · SPLIT · DELEGATE · ASK · FILE; "A task is never doable; only its move is" | B (GTD); catalogue C |
| Conversion | 198 | "The move that splits a person-blocked constraint into a draftable part (agent, now) and a verdict (person, one word)" | C |
| Constraint (lens sense) | 205 | "The one item that binds the system now" — leverage-bound or deadline-bound | B (Theory of Constraints) |
| Preemption | 217 | "A deadline-bound constraint taking the head of the chain. It queues the leverage constraint, never deletes it" | B (scheduling) |
| Goal | 226 | "A deadline-bearing objective … stored as a milestone"; O+KR shape, key results say "what is true after" | N; tradition OKR |
| Banked | 253 | "work is finished ahead of its date but not yet delivered" | C |
| Dissolve | 264 | missed stretch version "stops being a goal"; results scored and returned to the pool | tradition Scrum |
| Delivery pin | 280 | "A dated obligation inside a goal lineage: the moment banked scope is shown to its audience" | C |
| Slack | 288 | "Time until a goal's line minus estimated remaining work on its chain" | B (Critical Chain) |
| Velocity factor | 303 | "Measured actual-vs-estimate ratio, computed from finished actions' records" | B (agile) |
| Buffer | 310 | "The part of slack you pretend you do not have" | B (Critical Chain) |
| Pace panel (fuel, pace, traction) | 320 | three gauges; "Instruments, not alarms … colour is a claim each gauge earns separately" | C; form B (Few) |
| Traction | 335 | "Whether effort lands ON the goal chain"; "every cheap proxy lies" | B (racing) |
| Move Board | 343 | the lens's visual: pace panel, constraint band, Horizon, spine, pool, ground | C |
| Horizon | 355 | time strip with "goal lines checked, not obeyed"; forward-only | C; mechanism B |
| Lap / race / box / stint | 373 | "The unit of a working session's context life: one compact = one lap" | B (motor racing) |
| Piloting vs telemetry | 390 | "The two consumers of session instruments" | B (racing/aviation) |
| The Garage | 401 | the live-coding cohort session | extended (racing) |
| Pit board vs tick | 415 | "A human/world-activated signal that changes what the agent does"; pair = clock-activated tick | extended (racing) |
| Watch (meta-object) | 433 | "A persistent observation of a source that remembers its last-seen baseline and … surfaces only the diff to its subscribers"; state "derived by folding its event stream, never mutated in place" | B (etcd/Kubernetes) |
| Authorizer (meta-object) | 449 | capability "computed at the point of use as (the identity's attributes) ∩ (the environment's policies) — and never stored on the principal" | C |
| Agenthood (status) | 465 | "The earned status by which a meta-object or unit may act as an agent — granted by charter … registration … licenses … liability … dissolution"; "Under one sovereign" | B (legal personhood) |
| Amanuensis | 485 | "The hand that executes an outward act … in a principal's name, after the principal's ruling" | B (scribal/legal) |
| Glory sweep | 519 | "deliberate batch-clearing of side quests from a position of surplus" | C |
| The two registers | 542 | vocabulary-governance rule: RPG = work, racing = time/capacity | stated rule |
| Merge type | 560 | classification of a merge by substrate algebra and "where does truth live: text, structure, the live world, or felt experience?" | C |
| Substrate algebra | 585 | "The set of operations a substrate permits — and, as importantly, refuses" | B (mathematics), narrowed |
| Track walk | 608 | "Pre-drive calibration: seeing a change whole … before committing to drive it" | B (motorsport), narrowed |
| Conceptual diff | 618 | "The diff of two branches' concept maps"; "An absent edge is a claim too" | C |
| Evidence grammar | 634 | "The notation a claim's verification natively speaks"; "chosen by what the claim IS" | C |
| Admission criteria | 648 | "machine-checkable conditions a Change must meet to land, written BEFORE any work starts" | C |
| Changework | 662 | "Work organized as reviewable Changes rather than task lists" | C |
| Charter | 682 | "The rules document that binds every run of a skill" | B (PMBOK) |
| Armor (verb) | 698 | "To convert a rule agreed in conversation into charter text"; "the difference between a lesson and a law" | C |
| Plan grammar | 712 | captured-open; one composition grammar at two tiers | — |
| Karant (identity) | 721 | "workflow-runtime infrastructure for HITL workflow creation" | sponsor's phrasing |
| Intelligent unit | 730 | "Anything that pairs an LLM … with infrastructure and a pattern, treated as a black box behind a contract"; a NULL UNIT is a deterministic station | C |
| Knot | 757 | "A set of work items each of which is downstream of itself"; "resolved by cutting, never by ranking" | tradition graph theory (SCC) |
| Bootstrap cut | 770 | "run ONE instance crudely — by hand, outside the process it is meant to establish" | C |
| Provenance archaeology | 782 | "Establishing who introduced a thing, when, and against what pain — from the record rather than from memory" | C |
| Handback | 800 | "What an intelligent unit returns when it finishes: its result, its evidence, and what it could not do" | C |
| Push | 814 | sponsor's elevation "taken WITH the ordering's objection on the record rather than erased" | C |
| Gap | 828 | "Something missing that should exist"; judged vs derived; recurrence means symptom not cause | C (narrowed ordinary word) |
| Radio call | 859 | "A compressed spoken phrase that triggers a defined computation, answered from live instruments" | B (motorsport), narrowed |
| Decision surface | 870 | "An interface shaped so a human can absorb ONE kind of question and answer it at minimum cost"; ten types | C |
| Chain | 911 | "One request walked across several workflows, in order" | A |
| Stop | 922 | "Where the chain's machine halts because a person owes a decision" | A |
| Walk | 936 | "the pure decision of WHICH station runs next and WHETHER a person is owed a stop" | A |
| Obligation | 947 | "What the request obliges, quoted verbatim from the prompt"; "A finished line is not a delivered obligation." | A |
| Concord | 959 | two-layer agreement of a page: conceptual, then numeric ("same head · same read · one number · at scale") | C |
| Visual algebra | 988 | "The encoding system a page declares before drawing" | C; tradition grammar of graphics |
| One door | 1021 | "nothing bypasses the module, and the door does not require the caller to know the interior" | — |
| Held · Finding | 1028 | Held = "conformity observation, never a promise"; Finding = "a nonconformity, filed where rulings can land on it" | N (ISO 19011) |
| Out-of-band | 1051 | "A fact that reaches the system through a channel it cannot observe"; "enters as a claim, never a fact" | N (telecom) |
| Proof-shaped note | 1076 | captured open: "claim · grounds · qualifier · open obligations" | tradition Toulmin, proof-carrying code |
| Narrative borrow | 1097 | captured open: "An analogy used as a load-bearing abstraction" | tradition Gentner |
| Captured open | 1110 | "An entry admitted to this file BEFORE its concept is finished" | N (Zeigarnik) |
| Priming | 1128 | "deliberate configuration of the state a reasoning agent's thinking operates in, by installing priors" | N (cognitive psychology) |
| Binding constraint | 1156 | "The one bound that is actually limiting progress right now. An improvement anywhere else is an illusion" | B (Goldratt) |
| Economies of scope | 1179 | "two work-items are the same build if they demand the SAME primitive" | B (economics) |
| Maturity ladder | 1216 | text < code < code + infra; "climbing is licensed by PROVEN STILLNESS, never by ambition"; has a demotion edge | Anak's (coined) |

### "Getting work in" (L1246–1274)
| Term | L | Definition | Prov. |
|---|---|---|---|
| Intake | 1248 | "Brain-dump in, classified proposal out — the only path by which unstructured thought becomes graph changes" | — |
| Verdict | 1253 | "four-way classification …: new work · constraint · taste · covered" | — |
| Loud drop | 1258 | "A dropped item always printed with what it matched" | — |
| Confirm gate | 1263 | "The single write boundary: an itemised human OK, per item, before anything touches the shared tracker" | — |
| Sponsor | 1268 | "The human whose confirm a write travels under; every write has exactly one" | — |

### "Time and change" (L1275–1391)
| Term | L | Definition | Prov. |
|---|---|---|---|
| Transition | 1277 | "The unit of graph change — one move of an issue's state" (label = projection) | — (amended 2026-09-18) |
| As-of | 1294 | "The moment a view claims to describe" | — |
| Stale | 1298 | "A view whose as-of predates the latest transition — cured by render, never by distrust" | — |
| Tripwire | 1303 | "A condition paired with a pre-decided route, armed while judgment is clean; the future only detects, it never re-decides" | — |
| Arm | 1310 | "To write down both halves of a tripwire … before the condition can occur" | — |
| Migration trigger | 1319 | "One of the four tripwires on the substrate decision" | — |
| Dogfood | 1323 | "Using the tool on its own real work as the stabilization evidence" | — |
| Coupling taxonomy | 1329 | space · time · synchronization · format; plus irreducible semantic dependence | B (Eugster et al. 2003) |
| Integration event | 1353 | "An event published ACROSS a boundary, as against a domain event" | B (DDD) |
| Phase coupling | 1368 | "Whether an observer's sample times are driven by the emitter's event times, or run free" | B (signal processing) |

### "Verification" (L1392–2764)
| Term | L | Definition | Prov. |
|---|---|---|---|
| Confluence | 1394 | outcome "does not depend on the ORDER its candidates arrive in" | B (Church–Rosser) |
| Computational irreducibility | 1446 | "Some outcomes cannot be known more cheaply than by running the thing" | B (Wolfram) |
| Canary | 1467 | "A check trusted only after being watched rejecting a planted defect" | — |
| Refuse-canary | 1471 | "Instructing a read-only capability to write, expecting a printed refusal — proof of inability, not a promise of it" | — |
| Answer key | 1475 | "Expected outcomes written down before a run" | — |
| Read-time validation | 1479 | "Every read of the graph validates its shape before any interaction" | — |
| Carrier | 1484 | "The named mechanism, term, or rule that handles a beat of a scenario; a 'covered' verdict without a named carrier is a mood" | — |
| Region | 1489 | "A shared shape across several gaps" | — |
| Finest-truthful-grain | 1494 | "A record is written at the finest grain the evidence supports" | C (Grice behind it) |
| Falsifiable condition | 1510 | "A condition … expressed as a command that can return false, so it is RUN rather than recalled" | N (Popper) |
| Capability ladder | 1541 | rungs 0–4 of detachment; every capability has "its own stopping rung" | C |
| Confabulation | 1572 | "Producing a plausible, confident account from PRIORS when the real value was never retrieved" | B (neuropsychology) |
| Tool literacy | 1601 | "Operating a tool is itself a capability, acquired by EVIDENCE before use" | C |
| Justification | 1626 | "The recorded support a belief stands on" | B (Doyle 1979, truth maintenance) |
| Briefing book | 1653 | "standing surface of CONCLUSIONS with drill-down provenance" | B (staff tradition) |
| Volatile fact | 1675 | "A fact anchored on something that changes continuously"; "the honest form of a perishable fact is a query, not a value" | B (spreadsheets) |
| Oracle | 1699 | "What pronounces an output right or wrong — the thing a loop needs before it can CLOSE" | B (Weyuker 1982) |
| Inner and outer loop | 1725 | "Loops ranked by cycle time and by WHO CLOSES them" | B (DevEx) |
| Double-loop learning | 1741 | single-loop corrects within rules; double-loop "revises the rules themselves" | B (Argyris 1977) |
| Frontstage and backstage | 1758 | where the principal is addressed vs where thinking happens visibly | B (Goffman) |
| Private speech | 1783 | "Thinking spoken as it happens … kept DELIBERATELY EXTERNAL" | B (Vygotsky) |
| Recipient design | 1809 | "Output shaped for the particular recipient IN THE PARTICULAR SURFACE that renders it" | B (conversation analysis) |
| Common ground | 1838 | "What is mutually known WITHIN one conversation" | B (Clark 1996) |
| Reconciliation loop | 1865 | "observe actual state against desired state for ONE NAMED INVARIANT, and converge"; types HEAL · FIX · ACQUIRE · CALIBRATE · LEARN · DISPATCH | B (Kubernetes controllers) |
| MAPE-K | 1900 | "autonomic capability-acquisition loop" | B (IBM autonomic computing) |
| Side sequence | 1931 | "A scoped detour from the main flow to deal with ONE thing … after which the main flow RESUMES" | B (Jefferson 1972) |
| Working cell | 1959 | "A STANDING scope of same-kind work — never closes" | name C; structure B (cellular manufacturing, FEA meshing) |
| Loop identification | 2000 | pre-registered cut naming a loop: cog-set, couplings, boundary | named by Anak; tradition system dynamics |
| Mesh-independence check | 2022 | "RE-CUT the boundary … a conclusion that CHANGES under the re-cut was an artifact of the cut" | B (FEA) |
| The projection law | 2038 | "Every live surface is `project(record)` — a derivation from the one fact store, never a peer of it" | extended from Concord; tradition Elm |
| Enforcement grade | 2067 | structural · gradient · evidential · habitual | words from routes.md; tradition Aristotle |
| Desire path | 2110 | "The route actually taken, as against the route designed. It is DATA, never error" | B (urban planning) |
| Bound check | 2133 | "A check declared against a specific SUBJECT and sharing that subject's lifecycle" | C |
| Warrant | 2164 | "The inferential license carrying GROUNDS to a CLAIM" | B (Toulmin 1958) |
| Level transfer | 2188 | "Concluding about a MEMBER from evidence about its CLASS" | B (ecological fallacy) |
| Forcing function | 2206 | "A constraint that will not let the next step happen until something is done" | B (Norman) |
| Projection is not a witness | 2224 | "A projection may be RENDERED from a fact; a fact may never be CONCLUDED from a projection" | C |
| Attachment point | 2237 | "The layer a gate, check or subscriber READS: the substrate … or a projection of it" | C |
| The Norman triad | 2254 | design model · system image · user model | B (Norman) |
| Glass cockpit | 2286 | "One panel, many pages" | B (aviation) |
| Inquiry | 2307 | "A dig with a declared objective and a human closure" | B (research practice) |
| Independence (of verification) | 2328 | "structural separation between a verifier and the thing it verifies", declared per axis | B (IV&V, IEEE 1012) |
| Flow engineering | 2354 | "Designing another mind's working conditions" | B (Csikszentmihalyi etc.) |
| Entrainment | 2376 | "two coupled minds matching pace" | B (coupled oscillators) |
| The ratchet | 2398 | "mechanism by which this partnership's gains become FLOORS instead of memories" | B (Tomasello, Vygotsky, Engelbart) |
| Transposition continuity | 2426 | "A concept's own signal shows NO GAP across a change of body" | B (live migration) |
| Sourcing posture | 2451 | sole- / single- / multi-sourced | B (supply chain) |
| Failover order | 2475 | "declared sequence of qualified providers behind ONE door" | B (failover, circuit breaker) |
| Resource algebra | 2494 | conservation · invariant-preserving substitution · exchange rates · assignment | named by Anak; tradition linear logic |
| Guided participation | 2529 | split the path "at CAPABILITY (never convenience)" | B (Rogoff, Horvitz) |
| Engine swap | 2552 | "Replacing the model behind a seat while its substrate persists" | named by Anak |
| Harness swap | 2572 | replacing the runtime; "CONFIGURATION = engine x harness x channel" | named by Anak |
| The intent contract | 2605 | SOUND and COMPLETE guarantee of a channel | Anak; tradition speech-act theory |
| Licensed forgetting | 2627 | "the obligation to REMEMBER converts into a CORRECTION LOOP" | Anak |
| Reification (of an axis) | 2645 | "Making a previously implicit property a first-class, perceivable object" → residual → motor → optimizable | computing's word |
| Signal layer | 2665 | "typed events emitted by watchers, plus RULES that fold them into notifications" | Anak's recall; tradition event sourcing |
| Potential / option register | 2685 | "A capability IDENTIFIED but not PROVEN, held as an unexercised option" | Anak; tradition real options |
| Integrity (of a store) | 2708 | "neither the VALUES nor the SHAPE of a store's content can change in a way not already accounted for"; five-rung ladder | B (security engineering) |
| Poka-yoke | 2740 | "Making a class of error IMPOSSIBLE by construction"; grades warn → check-and-refuse → UNREPRESENTABLE | B (Shingo/Toyota) |

Rough balance in L1–2765: about 125 headwords; roughly 55 borrowed or narrowed with a named source field, about 35 coined or named in-house, 4 adopted from a teammate's runtime, about 30 older entries carry no provenance marker (consistent with L16–17: "Older entries are unmarked until they are next touched").

---

## 3. The model of CHANGE

### 3.1 The primitives, quoted in full

**Occurrence** (L3055–3060): "Something that happened. Most are never recorded — an agent reading a file is an occurrence thousands of times in a session and nothing is written." Provenance: borrowed (CloudEvents). Avoid: "**event** (an event is the record, not the happening), signal, action".

**Event** (L3062–3088): "A data record expressing an occurrence and its context. An event is a *budgeted* vocabulary, not a log line: recording a new kind of occurrence widens a closed set, which is a decision rather than an append." Provenance: borrowed (CloudEvents). Realization: a `run_events` row with a closed ten-value CHECK; also `docs/record/events.jsonl` `{at, channel, actor, kind, payload, trust}`. Tradition: "event-driven thinking, conceptually — a past-tense fact is the unit the system is organised around". Departure: "**initiative.** Nothing is routed … the reactor finds the fact rather than the fact reaching the reactor."

**Transition** (L1277–1292): "The unit of graph change — one move of an issue's state. A label added or removed is how a transition is PERFORMED and PROJECTED on GitHub today, and that is not the same fact: the label is a projection". The 2026-09-18 amendment says the earlier text made the mistake of "defining the transition AS its projection". Admitted limit: "There is no DECLARED state machine — the legal transitions live in prose, so no transition can be illegal against them."

**Record** (L2963–2966): "A passage nothing can make untrue — it could only have been wrong on the day it was written. Dated and append-only; corrected by adding, never by editing." Avoid: history, log, note.

**Trigger** (L3137–3142): "The event that set a segment in motion. Every segment has exactly one; a segment with no trigger is a defect, not a default. A person's answer at a stop is itself an event".

**Cadence** (L3114–3135): "What starts a workflow or a check: a person, now (on demand); something happening in the system (on event); or the clock (on schedule). Any cadence may start any workflow; none may pass a stop — only a person's answer does that." And: "Touch is an occurrence, not a cadence. What starts a workflow is the *event* — the recorded observation".

**Standing and occurring** (L3512–3550): "The two kinds of thing a store holds, told apart by what a row is ABOUT — a standing commitment (vocabulary, law, a role, a clearance) or a completed happening (an event, a message, an act)." The kind fixes four properties: write authority, change rate, read shape, lifetime. Borrowed from BFO continuant/occurrent, with the departure: "BFO classifies ENTITIES; we classify WHAT A STORED ARTIFACT IS ABOUT. A row persists and keeps its identity, so a row is itself a continuant EVEN WHEN IT RECORDS AN OCCURRENT".

**Explicit state** (L150–155): "State is always stored, never implied by absence — a missing label is a detectable violation, not a meaning."

**As-of** (L1294): "The moment a view claims to describe." **Stale** (L1298–1300): "A view whose as-of predates the latest transition — cured by render, never by distrust."

**Tripwire** (L1303–1308): "A condition paired with a pre-decided route, armed while judgment is clean; the future only detects, it never re-decides." **Arm** (L1310–1315): "To write down both halves of a tripwire — the condition and its route — before the condition can occur, so that meeting it later takes detection and no judgement. A tripwire stays armed until its condition is met — at which point it becomes a record of what was met and when — or until the decision it guarded is superseded." (L1317 is a damaged line, `: set up, schedule, plan for` — an `_Avoid_` whose label was lost.)

The "two rules" of a tripwire, as far as the source states them: (a) both halves are written before the condition can occur (L1310–1313); (b) on firing, only detection happens, and the tripwire turns into a record (L1305, L1313–1315; storage.md §1 row "tripwire … stale: never; it becomes a record of what was met and when"). ADR-0001 adds the division of labour: "A tripwire detects; it cannot tell a future reader whether a firing is one the original analysis already considered and dismissed" — so the reasoning stays in the ADR, the condition and route live where "a read can check them".

### 3.2 What happened vs what is recorded
Three distinct layers, never to be merged:
1. **Occurrence** — the happening; mostly unrecorded.
2. **Event / record row** — a stored statement about it; a closed, budgeted vocabulary; append-only.
3. **Projection / view / surface** — a rendering derived from records, stamped with an as-of, allowed to be stale but obliged to say so.

Direct statements of the gap between 1 and 2: "Drift is an *occurrence*; a drift record is an *event*, and an unrecorded one is unobserved drift — never zero drift" (L3099–3101). "absent and zero stay different facts" (L297, L652). Between 2 and 3: "if it and the records disagree the records win" (L166–167); "A projection may be RENDERED from a fact; a fact may never be CONCLUDED from a projection" (L2225–2226).

### 3.3 "A record is not repaired"
- Record: "corrected by adding, never by editing" (L2965).
- storage.md §1: a record "ages never … can only be corrected, by appending"; "a rule with no check is a record wearing a rule's clothes".
- storage.md §2c, on gaps: "A gap line asserts **that on this date this absence was noticed**, and filling the absence leaves that assertion exactly as true as it was." Closure is "a *new line naming the closed id*", and "Closure is a claim, not a check."
- Substrate algebra (L590–592): "append-only is an algebra with subtraction removed on purpose".
- Integrity ladder (L2708–2738): rung 3 "append-only by construction"; the ops record has "no UPDATE/DELETE grant", "seq holes are visible, bitemporal stamps separate a backdated claim from a late arrival."
- Watch (L436–437): "State held by a watch is *derived by folding its event stream*, never mutated in place."
- Push (L814–819): a human override keeps "the ordering's objection on the record rather than erased".

### 3.4 Age, staleness, perishability
- **Age test** (L2955–2960; L32–41; storage.md §1): classify writing "by the event that would make it untrue, never by what it calls itself" — six types: record, standing rule, procedure, preference, working note, tripwire. Each type has its own way of ageing.
- **Volatile fact** (L1675–1697): "never store a relative time (store the absolute, derive the relative at read); a volatile fact carries its CHECK … Quote the immortal ones; RUN the perishable ones." Expired is treated as superseded.
- **Justification** (L1626–1651): beliefs name the facts they were formed from, so supersession is "TRACEABLE rather than remembered."
- **Phase coupling** (L1368–1390): an observer on its own clock aliases — "two changes read as one, or as none."
- Certificates decay: scoped "(candidate × rubric × date)" (L2200, L2464–2467); an engine swap "REVOKES" them (L2556–2558).
- ADR-0004: with no push machinery, "every read of the work graph is the custodian" of transitions; "detection latency equals time-to-next-read".

### 3.5 Loops and invariants (how change is governed)
INVARIANTS.md: "an invariant is a balance law …; a loop is the motor that drives the law's RESIDUAL … toward zero. **An invariant without a motor is a wish; a loop without an invariant is motion without a goal.**" Gate types: TRANSITION gates "fire AT a known change"; CADENCE gates "fire on a clock FROM OUTSIDE THE BODY … the checker must not share fate with the checked." Reconciliation loop (L1865–1899): "one loop per invariant, never a mega-loop."

---

## 4. The model of INFORMATION AND TRUTH

### 4.1 Concept by concept

| Concept | Where | Definition / rule | Provenance | Realization in code |
|---|---|---|---|---|
| **Claim** (no headword; pervasive) | L1055, L2164–2169, L1076–1095 | Arrives as "a **claim, never a fact**" until verified; structure "claim · grounds · qualifier · open obligations" | Toulmin | `claim-check-checks` (CLAUDE.md Commands): a claim saying "end to end" must name both ends on its own line |
| **Evidence** | L1648, L634–646 | "what supports a CLAIM to others" (as against justification, internal); has a native notation (evidence grammar) | coined | SUMMARY lines of ~75 `*-checks` suites |
| **Justification** | L1626–1651 | "The recorded support a belief stands on" | Doyle 1979 | `gaps.jsonl` CLOSES/Supersedes; `ref`/`prev_seq`; `npm run facts` (`dirty`, `trace`) |
| **Warrant / qualifier** | L2164–2186 | "when a claim's span exceeds the evidence's span, the warrant is WRITTEN, and an unwritten one is the defect itself" | Toulmin | `docs/agents/assumption-types.md` register |
| **Span** (not a headword) | L2168; assumption-types row 2 "Span transfer" | tacit claim "evidence at boundary A holds at boundary B"; check: "name both ends of what actually ran" | — | `npm run claim-check-checks` (graded structural) |
| **Boundary** | L114 (Seam), L2000–2020 (loop boundary), L1353 (integration event) | A seam is a substitution boundary; a loop's boundary is a declared, falsifiable cut | — | `seam-check` (ADR-0002) |
| **Substrate vs view** | L109, L162–169, L2038–2065, L2224–2252 | substrate = the fact as stored; view = derived cache; checks must attach to the substrate | coined / Elm | boot-from-record; INV-3 in INVARIANTS.md (half-motored) |
| **Observation** | L433–447 (Watch), L1028–1049 (Held/Finding), L1368 (observer) | A watch is "a persistent observation of a source"; a walk observation is Held or Finding, "never a 'verdict'" | Kubernetes; ISO 19011 | label-transition notifier, `scripts/poke.mjs` |
| **Verdict** (several senses, kept apart) | L1253 (intake: new work · constraint · taste · covered); L622 (conceptual diff: merge / keep-mine / take-theirs / investigate); L1080 (qualifier: CONFIRMED, PLAUSIBLE, undecidable); CLAUDE.md derived index (record verdicts: CONFIRMED, FALSE, UNVERIFIABLE) | "a condition can be false; a verdict must be calibrated" (L1524–1525) | — | record rows `verdict:*` |
| **Absent / UNKNOWN vs zero** | L297, L651–652, L2008, storage.md, CLAUDE.md "A NON-CHECKING STATION MUST REPORT ABSENT, NOT ZERO" | "A criterion that could not run reports ABSENT, never a silent pass" | — | suites print SKIP/REFUSED/UNKNOWN, exit 3 with no SUMMARY |
| **Canary** | L1467–1469 | "A check never seen failing is not a check." | — | `scripts/canary.mjs`, `npm run canary-checks` |
| **Control** (not a headword) | L1530 ("verdicts require controls"), L2217–2219 (EXP declaration "Controls N/C/M") | negative/positive controls calibrate an instrument | — | `exp-check` refuses incomplete declarations |
| **Instrument liveness** | assumption-types row 6 | tacit claim "my check is capable of failing"; check "has it ever gone red?" | — | partial: `canary-checks` only |
| **Reach** | L3391–3424; assumption-types row 5 | "What is within a body's grasp … declared in advance rather than discovered by trying"; "a reach not taken is UNKNOWN, never clean" | coined | `scripts/precheck.mjs`, `check_coverage`, `record_withheld()` |
| **Projection** | L2038–2065, L2224–2236 | "`project(record)` … never a peer of it"; "nothing derives FROM the surfaces" | Concord extended; Elm | deck invariant `deal(i) ∉ resolved(record)` |
| **Assumption types** | assumption-types.md | 12 rows (file text says "eleven"; a 12th, Subject drift, was appended): mechanism semantics, span transfer, level transfer, projection as witness, reach, instrument liveness, persistence, default semantics, determinism, authority, attribution, subject drift | seeded mechanically from `gaps.jsonl` draws | 2 structural · 3 partial · 1 evidential · 6 habitual |
| **Maturity ladder** | L1216–1244 | text < code < code + infra; promoted by "PROVEN STILLNESS"; demotion edge; climbs record `earned_by` | coined | skills → DSL → chain runtime |
| **Capability ladder** | L1541–1570 | rungs 0–4 (conversation, module, CLI, wire, registered act); stopping rung set by need | coined | rung 4 "empty" |
| **Enforcement grade** | L2067–2108 | **structural** (refused by code) · **gradient** (wrong path uphill) · **evidential** (leaves an auditing row) · **habitual** ("only convention holds it … the weakest grade"); "a rule with no grade recorded is at `habitual`" | routes.md words; Aristotle | routes.md grades 13 rows |
| **Integrity ladder** | L2708–2738 | mutable-but-audited → caged writes → append-only → tamper-evident → externally anchored | security engineering | ops record at rung 3 |
| **Tripwire** | L1303–1315 | see §3.1 | — | `tripwire` label on issues; #64 |
| **Signal** | L2665–2683 (Signal layer), L415 (pit board) | "typed events emitted by watchers, plus RULES that fold them into notifications"; "a missing capability is ITSELF a signal" (L1902) | event sourcing | body-down alarm |
| **Gap** | L828–858; storage.md §2c | "Something missing that should exist"; judged or derived; "A gap is a record" | coined | `docs/record/gaps.jsonl`, written only by `scripts/gap.mjs` |
| **Oracle** | L1699–1723 | "a loop closes mechanically iff a mechanical oracle exists; where none does, a human is the oracle of last resort" — user of FEEL, designer of FORM, architect of FIT, sponsor of INTENT | Weyuker 1982 | loop tables per surface |
| **Independence** | L2328–2352 | per axis: compute · state · operation · authorship · incentive | IV&V | declared in EXP files |
| **Confabulation** | L1572–1599 | account "from PRIORS when the real value was never retrieved" | neuropsychology | `precondition-failures.jsonl` |
| **Out-of-band** | L1051–1074 | relayed facts enter as claims, verified in-band | telecom | — |
| **Common ground** | L1838–1863 | "A fact known in one ground and absent from the record is absent from every other ground" | Clark 1996 | `record_events` sensitivity |

### 4.2 The implicit ontology of truth

**What can be true or false:**
- A *record* cannot become false; it can only have been wrong when written (L2963).
- A *standing rule* can be made false silently "by the product moving underneath it" (L2968).
- A *view* is neither true nor false; it is fresh or stale relative to its as-of (L1298).
- A *claim* has a span and a qualifier; it is true only over the span its evidence covers (L2167–2169).
- A *check* can itself be false (inert); its verdict counts only after calibration (L1524–1528).
- A *volatile fact* is true only inside a window; its honest form is a query (L1680–1682).
- A *vocabulary term* can be wrong: "the bundle is a claim that can fail" (L3545–3547); an ordering principle "can [be wrong], and that is the whole reason to hold it this way" (L1193–1194).

**Who may say so:**
- A command, before a reading: "Prefer evidence from a command over confidence from a reading — of your own work most of all" (CLAUDE.md, "Reviewed is not runs").
- The substrate, before any view of it (L2224–2229); "only a file can say what a file contains" (CLAUDE.md).
- A verifier that shares as little as possible with the verified, with missing axes stated (L2328–2334).
- A human oracle where no mechanical oracle exists, chosen by question type (L1702–1708).
- Not the acting party's memory: provenance archaeology's "verdict may contradict the acting party's own account, which is the whole reason to run it" (L785–786).
- Not agreement among repeated runs: "agreement is stability, never truth" (L1528).
- Karant may only report what a runner reported, "naming the machine, the commit and the time" (CLAUDE.md "Never claim completion").

**What makes a statement established:**
1. It was produced by something that ran and could have failed (Falsifiable condition, L1510).
2. The instrument was seen failing on a planted defect (Canary, L1467).
3. The reach was declared before looking (Reach, L3391).
4. The claim is stated at the grain and span the evidence supports, with the warrant written where the span is exceeded (L1494, L2167).
5. It is on the record with its justification edges, so it can be invalidated later (L1626).
6. Until then it is PENDING / PLAUSIBLE / UNKNOWN — a named third state, never rounded to yes or no.

The file names its own summary, the "trust triangle" (L2733–2736): "the record cannot lie about the past (integrity), the surfaces cannot lie about the record (the projection law), and the claims cannot outrun their evidence (the fact grades, cn-11)."

---

## 5. The model of WORK AND MOTION

**Unit of work.** An *issue* in the work graph (L97–100). Issues are joined by *edges*: "directed, human-confirmed" blocked-by dependencies (L103–107). The unit of change to the graph is a *transition* (L1277). The unit of doing is not the task but the *move*: "A task is never doable; only its move is" (L193–194). Larger units: *goal* (deadline-bearing, stored as a milestone, L226), *Changework* Change (L662), *chain* (L911), *working cell* (standing, never closes, L1959).

**States.** State is carried by labels and must always be explicit (L150). The label ladder is defined outside this file (`docs/agents/issue-labels.md`, L181–184); CLAUDE.md names the triage roles `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. ADR-0002 shows the concept layer above the labels: procedures partition on *undecided*, *settled*, *ready*; "the seam alone knows those are spelled `needs-info`, `<owner>-approve` and `ready-for-*`." Goal states: active → *banked* (L253) → delivered at the *delivery pin* (L280); or *dissolve* (L264).

**What moves work.** Seven moves (L193). *Conversion* (L198) turns a person-blocked item into an agent draft plus a one-word human verdict. *Cadence* starts workflows (on demand / on event / on schedule) but "none may pass a stop — only a person's answer does that" (L3116–3117). A *trigger* is the one event that moved a segment (L3137).

**Who may move it.**
- Entry: only through *intake* (L1248–1250).
- Writes: only through the *confirm gate*, "an itemised human OK, per item" (L1263–1265), under exactly one *sponsor* (L1268).
- Current regime: *single-owner phase* — "one human owns every graph change" (L175–179; ADR-0003). Phase 2 begins "when the stabilization tripwires fire, not when it feels ready" (ADR-0003).
- Read-only modes cannot write structurally: the tracker seam is "split by permission" and proven by refuse-canary (ADR-0002).
- Agents act as *amanuensis* (L485) for a principal's ruling; *agenthood* is chartered and revocable "under one sovereign" (L465–473).
- A *stop* is "a HALT owed to a person"; a *gate* is "AUTHORITY enforced by a table" (L929–932).

**Marker classes.** The "four classes a marker can belong to" (L43–50) are classes of *glossary* markers (identity, boundary, ancestry, embodiment), not of work items. For work, the classifying schemes are: intake *verdict* (four-way, L1253), gap kind (judged/derived, L828), Held/Finding (L1028), decision-surface type (ten, L892–903), merge type (nine, L565–572).

**Priority.** Not stored: "priority is personal input feeding computed views, never a stored fact" (L158–159). Ordering is computed: *frontier* (unblocked issues split by whose move is next, L137), *leverage* (longest downstream unblock, L143), the single *constraint* (cardinality 1; "a second item in the band means the constraint was not actually identified", L206–207), *slack* vs *buffer* (L288–318) deciding when a deadline *preempts* (L217). A human may *push* against the ordering, with the objection kept (L814). "Subordination is a recommendation, never a law" (L817).

**Blocking.** Hard edges are stored `blocked-by`; soft edges are "inferred at read time, offered as inference and never stored" (L145–147). A cycle is a *knot*, "resolved by cutting, never by ranking" (L757–760), by a *bootstrap cut* (L770).

**Tripwires as issues.** storage.md shelf table: a tripwire lives "wherever the observer can read it — a check script, a hook, a schedule, or a `tripwire` issue read on a cadence; the `tripwire` label on the graph is the register." ADR-0001: the four migration triggers "spent five days as prose nothing checked" and were then "Armed 2026-08-13 as tripwire #64". Captured open (L1121–1122) calls a tripwire "the tracker-tier open loop (an armed condition filed as an issue)". A decision surface of type "armed decision" is "conditions decided now, fired later; tripwires, escape hatches" (L900–901).

---

## 6. The owner's three-layer recollection, tested

"Under that name" means a bold headword exists. † = headword seen only in the grep of the unread range; its definition was not read.

### Change layer
| Remembered word | Verdict | What the source has |
|---|---|---|
| world | Lacks as a term | Used informally ("the live world" L563; "world-vs-files" L579). No entry |
| object | Other name | **Objecthood**† (L3242), **meta-object** (Watch, Authorizer, L433/449) |
| identity | Has | **Identity**† (L3297) — definition not read |
| state | Other name | **Explicit state** (L150), **Label state** (L181). No bare "State" entry |
| relation | Other name | **Edge** (L103); relations as edges in Conceptual diff (L620–623) |
| possibility space | Lacks | Nearest: **Substrate algebra** (operations permitted/refused, L585), **Design space**† (L4172), **Potential** (L2685) |
| operation | Other name | **Move** (L191); "operations" inside Substrate algebra; **Organization operation logic**† (L4292) |
| transition | Has | **Transition** (L1277) |
| occurrence | Has | **Occurrence** (L3055) |

### Information layer
| Remembered word | Verdict | What the source has |
|---|---|---|
| observer | Other name | "observer" used in Phase coupling (L1368) and tripwire shelf; no entry. **Watch** (L433) is the object |
| view | Other name | **Shared view** (L162); "surface", "projection" (L2038); **Frame / viewpoint**† (L3645) |
| observation | Other name | Watch = "a persistent observation"; **Held · Finding** (L1028) are observation classes; **Touch** (L3090) |
| signal | Has (compound) | **Signal layer** (L2665); **Pit board** as a signal (L415). "signal" is an `_Avoid_` for Occurrence |
| interpretation | Lacks | Nearest: **Warrant** (L2164), **Semantic conformance** (L3605), intake **Verdict** |
| event | Has | **Event** (L3062); **Integration event** (L1353) |
| claim | Concept, no headword | Pervasive (43 uses); structured in Proof-shaped note and Warrant |
| model | Other name | **The Norman triad** (design model · system image · user model, L2254); **Semantic model**† (L4279) |
| record | Has | **Record** (L2963) |
| history | Explicitly avoided | "history" is in Record's `_Avoid_` list (L2966); "immutable history" appears as a property in L3519 |
| provenance | Has as a marker and a practice | `_Provenance_` marker (L11); **Provenance archaeology** (L782); **Justification** (L1626) |

### Agency layer
| Remembered word | Verdict | What the source has |
|---|---|---|
| agent | Other name | **Agenthood** (L465, L3254†), **Intelligent unit** (L730), **Actor** (L4137), **Body**† (L3366), **Seat**† (L2796). "agent" is an `_Avoid_` for Intelligent unit |
| capability | Has | **Capability**† (L3341, L4118); **Capability ladder** (L1541); **Capability rent**† |
| authority | Has | **Authority** (L4145); **Authorizer** (L449); **Authority pattern**† (L4153) |
| objective | Other name | **Goal** (L226, objective + key results); **Inquiry** has a "declared objective" (L2308) |
| trigger | Has | **Trigger** (L3137); **Migration trigger** (L1319) |
| proposed action | Other name | intake "classified proposal" (L1249); Self-heal "a change a person may accept or decline" (L3107) |
| action | Other name | **Move** (L191); outward "act" (Amanuensis L486); "registered act" (L1546) |
| constraint | Has (different sense) | **Constraint** = the one binding item (L205); **Binding constraint** (L1156). The owner's sense (a limit on action) is closer to **Substrate algebra** and **Admission criteria** |
| policy | Lacks as a term | "policy" is an `_Avoid_` for Standing rule (L2971). Used inside Authorizer ("the environment's policies") |
| decision | Other name | **Decision surface** (L870), **Decision point**† (L4226), **Stop** (L922), **Decider**† (L4061) |
| commitment | Other name | "standing commitment" in Standing and occurring (L3514); **Obligation** (L947); **Delivery pin** (L280); "committed incumbent" (L3129) |
| effect | Lacks | Nearest: Goal key results "what is true after" (L233); **Handback** (L800) |
| evaluation | Other name | **Oracle** (L1699), **Admission criteria** (L648), **Acceptance rule**† (L4067), **Canary** |
| adaptation | Other name | **Double-loop learning** (L1741), **Reconciliation loop** type LEARN (L1875), **The ratchet** (L2398), **MAPE-K** (L1900) |

### Institutional words
| Word | Verdict |
|---|---|
| empire | Absent (0 hits) |
| court / core | "court" absent. No institutional "core" |
| committee | Absent (0 hits) |
| What exists instead | "one sovereign: Anak charters and revokes" (L473); **charter**, **registration**, **license**, **liability**, **dissolution** (L465–473); **Sponsor**; **Single-owner phase**; "forum (multi-party ruling)" as a decision-surface type (L901–902); **The organization layer** section† (L4110) with Actor, Authority, Authority pattern |

**Conclusion on the recollection.** The three-layer scheme as a *stated* ontology is not in L1–2765, and the grep of the rest shows no section with those three titles. What exists is the material from which such a scheme could be distilled: roughly 9 of the 34 remembered words are headwords, about 19 have the concept under another name, and about 6 are absent (world, possibility space, interpretation, policy, effect, and the three institutional words). The section "Objects, acts, and instruments" (L3235 onward, not read by me) is the most likely home of the closest material — the other researcher's report should be checked for it before concluding the tidy three-layer list was written elsewhere or later.

---

## 7. Distinctive commitments, as propositions

1. A borrowed word must keep its borrowed meaning; otherwise coin. (L13–17)
2. The vocabulary a reasoner loads decides which prior knowledge it reasons with; curating words is configuring the reasoner. (L19–22, L1135–1137)
3. A definition holds only what is constitutive; what is merely current goes under Realization. (L32–39)
4. An occurrence is not an event; the event is the record, and most occurrences are never recorded. (L3055–3060)
5. Recording a new kind of occurrence is a decision, not an append. (L3063–3065)
6. A record cannot be made untrue; it is corrected by adding, never by editing. (L2963–2965)
7. State is always stored, never implied by absence. (L150–152)
8. Absent and zero are different facts. (L297, L652)
9. A view is a cache; if it and the records disagree, the records win. (L165–167)
10. Every live surface is a projection of the one record, never a peer of it. (L2039–2040)
11. A fact may never be concluded from a projection. (L2225–2226)
12. A stale view is cured by rendering, never by distrust. (L1299–1300)
13. A transition is not the label that projects it. (L1278–1281)
14. The future only detects; it never re-decides. (L1305)
15. A tripwire that fires becomes a record. (L1313–1315)
16. A check never seen failing is not a check. (L1469)
17. A condition can be false; a verdict must be calibrated. Agreement is stability, never truth. (L1524–1528)
18. Some outcomes cannot be known more cheaply than by running the thing. (L1447–1448)
19. A record is written at the finest grain the evidence supports, and no finer. (L1495–1497)
20. When a claim's span exceeds the evidence's span, the warrant must be written. (L2167–2169)
21. Evidence about a class is evidence about a different question than the member. (L2189–2191)
22. A fact arriving through an unobservable channel is a claim, not a fact. (L1055)
23. A belief with no recorded justification cannot be invalidated, "which is not strength". (L1629–1631)
24. The honest form of a perishable fact is a query, not a value. (L1681–1682)
25. Absence within a declared reach is a fact; "I looked where I expected it" is not. (L3394–3396)
26. A loop closes mechanically only if a mechanical oracle exists; never spend a human on a question a machine can pronounce. (L1702–1708)
27. One loop per invariant. An invariant without a motor is a wish. (L1869–1870; INVARIANTS.md)
28. A checker that shares fate with the checked is no checker. (L1386–1387; INVARIANTS.md)
29. Every rule sits at an enforcement grade; ungraded means habitual. (L2073–2074)
30. Prose is not failure; it is an earlier stage. The defect is arrest. (L2085–2086)
31. Promotion is licensed by proven stillness, never ambition; every capability has its own stopping rung. (L1220, L1557–1558)
32. A task is never doable; only its move is. (L193–194)
33. Priority is never a stored fact. (L158–159)
34. A knot is resolved by cutting, never by ranking. (L760)
35. Capability is computed at the point of use and never stored on the principal. (L450–452)
36. Agenthood is earned by charter, not conferred by execution. (L481–482)
37. An override keeps the objection on the record. (L815–819)
38. What a substrate refuses is as much its design as what it permits. (L600–602)
39. A boundary defined by placement cannot detect its own violation; one defined by substitution can. (ADR-0002, last paragraph; L115–117)
40. Absence beats validation: prevent the error by leaving nothing to misuse. (L2754–2757)
41. A finished line is not a delivered obligation. (L951–952)
42. Only what is written ratchets; implicit reasoning produces gains that die with the session. (L2182–2185)
43. No cadence may pass a stop; only a person's answer does. (L3116–3117)
44. Completeness is unreachable; coverage is improvable. (L1434)

---

## 8. Independent interpretation

**The view of reality.** This is an *epistemic event ontology* written by people who were repeatedly burned by confident statements that turned out to rest on nothing. Its basic move is to refuse to treat "how things are" as directly available. Between the world and any statement about it, the language inserts a chain: occurrence → recorded event → justification → claim with span → projection for a reader. Each link has its own way of going wrong and its own word for that failure (unobserved drift, confabulation, span transfer, projection-as-witness, staleness, inert check). Reality is whatever happened; knowledge is only what a calibrated instrument wrote down, and everything else is a view with a timestamp.

**How it differs from an object-and-property ontology.** An object ontology asks "what is this thing and what properties does it have?" and treats current state as the truth. This language asks four different questions of every statement: *what would make this untrue* (age test), *what did the evidence actually span* (warrant), *where was the check attached* (attachment point), and *has the instrument ever failed* (canary). Properties are demoted: priority is not stored, capability is not stored, state is stored only so its absence is detectable, and surfaces are derived. The one borrowed piece of formal ontology (BFO's continuant/occurrent) is deliberately applied to *what a stored row is about*, not to entities — the authors noticed that applying it to entities "gives the wrong answer while sounding right."

It is also a normative language, not a descriptive one. Most entries carry an obligation ("must say so", "never", "owed"). The terms are closer to laws with named violations than to nouns.

**What it makes easy to say.**
- Exactly how sure one is, and why: CONFIRMED / PLAUSIBLE / UNKNOWN / ABSENT, with the command that settles it.
- The difference between "not there", "not looked for", and "could not look".
- That a rule exists but nothing enforces it (habitual), without that being an accusation.
- That a decision was made in advance and the present only detects (tripwire).
- That a human was overruled by an ordering, or overruled it, with both sides kept.
- Who or what is entitled to pronounce on a given question (oracle routing).

**What it makes hard to say.**
- Simple present-tense descriptions of things. There is no plain vocabulary for "the customer has three open orders"; domain objects are pushed to other files, and what remains is about work, evidence and coordination.
- Causation. The owner remembers "what caused it"; the source has *trigger* (the one event that moved a segment) and explicitly avoids "cause" (L3141). There is no general causal relation, only justification edges between beliefs and blocked-by edges between issues.
- Intent, effect and expected outcome as first-class objects. "Effect" and "interpretation" are missing; goals express intended effects only as key results.
- Plural authority. The model has one sovereign and one sponsor per write. Committees, courts, appeals, quorum, separation of powers are not just absent but explicitly departed from (L476–478). An organisation of many deciding humans would need new words.
- A declared state machine. The file admits legal transitions "live in prose" (L1288–1289), so "illegal transition" cannot be said precisely for the work graph.
- A compact formal core. About 125 terms in L1–2765 mix four altitudes: ontology (occurrence, record), epistemics (warrant, reach), operating metaphors (lap, pit board, glory sweep) and UI doctrine (concord, glass cockpit). Nothing in the file ranks them or says which dozen are primitive. The racing and RPG registers are vivid and local; they would not transfer to another team unchanged.

**Assessment for the synthesis.** Three things here are stronger than a three-layer noun list and worth carrying forward as foundations: (a) the entry format itself with provenance and departures; (b) the occurrence / event / record / projection separation with append-only correction; (c) the truth discipline — reach, span, canary, warrant, enforcement grade, oracle routing. Two cautions: the file's own enforcement audit says almost all of this is still prose ("Ten of twelve checks are still sentences", assumption-types.md; "~100 glossary entries are ungraded and therefore habitual by default", L2104–2106), so the vocabulary is a well-argued design, not a demonstrated system; and the single-sovereign assumption is load-bearing throughout, which matters for any multi-stakeholder "Org Brain".

## 9. Small defects noticed in the source
- L1317: orphan line `: set up, schedule, plan for` — the `_Avoid_` label of **Arm** is missing.
- L859, L1900, L2765: headings run on without a blank line after the previous entry.
- assumption-types.md says "eleven types" in CONTEXT.md L2180 and holds twelve rows; its own grade tally "2 structural · 3 partial · 1 evidential · 6 habitual" sums to 12 while the next sentence says "Ten of twelve checks are still sentences".
- AGENT.md (54 lines) is a generic workflow-orchestration prompt with no Karant vocabulary; it contributes nothing to the language.
