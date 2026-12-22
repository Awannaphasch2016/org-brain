# R6 — Karant shared language, part 2 (CONTEXT.md 2765–4298, DSL code, PALAD, org layer)

Repository: /home/user/awannaphasch2016/karant (read-only; no code run). All line numbers are CONTEXT.md unless a file is named.

## 0. Coverage — what was and was not read

Read in full: CONTEXT.md 2765–4298; ADR-0005, ADR-0007; ADR-0006 lines 1–80; src/lib/dsl/core.ts (406), our-loop.ts (130), canary.ts (52), internal-lines.ts (144), scenario.ts (165); lines.ts 1–60; .claude/skills/palad/SKILL.md (255), BINDING.md, bindings/pocock-v0.md, palad-run, palad-bind, palad-evolve; map-workflow SKILL.md 1–90.

Read only partly or by headings:
- lines.ts 60–113 (the remaining six workflow lines) — not read.
- palad/LEDGER.md — header and three truncated rows only.
- docs/record/coordination-patterns-2026-0901.md (609 lines) — section headings, grep hits, and the recommendation (435–482).
- docs/record/standing-unit-ladder-2026-0906.md — headings and the §3 reconciliation table only.
- docs/spec/FACTORY.md — heading structure only (stations §4, gates §5, V2 §17 not read in body).
- semantic-alignment SKILL.md — headings only.
- docs/record/analogy-register.md — the ten lines around the Organizational Pattern Language only.
NOT read at all: ADR-0000; scripts/s14-dsl-org-checks.mts and dsl-parity-checks.mts (bodies); maturity-ladders.md; gaps.jsonl; docs/plan.md and docs/reports/*-body.html (which grep shows mention "authority pattern"); v2-model.ts.

Correction to the brief: the "Addressing" section (3948–4040) is NOT a model of communication between actors. It is a decoder for short IDs (`#N`, `ADR-000N`, `G1.1`, `S2·A4`, report handles). The ground / principal / ratified-participant / addressee / bystander vocabulary is NOT in my range; grep puts it earlier — **Common ground** at 1838 (Clark 1996 "Using Language", with Goffman's "Footing" 1979 participation framework, lines 1848–1850), Goffman 1956 at 1768, **Recipient design** at 1809, **Side sequence** at 1931, speech-act theory (Austin/Searle) at 2613. That is the other researcher's range; see §3.

---

## 1. Terms defined in 2765–4298, by section

Legend: B = borrowed (field), N = narrowed, C = coined, — = no provenance marker given.

### Branches (2765–2860)
| Term | Line | One-line definition (source words) | Prov. |
|---|---|---|---|
| Lineage | 2767 | "The recorded parent relation itself … written down or it does not exist" | — |
| Spine | 2774 | "One branch's path of ancestors, up to `develop`" | — |
| Family | 2780 | "One branch's spine PLUS its descendants and siblings" | — |
| Stream | 2788 | "A branch that carries one piece of work, sibling under `anak_dev`" | — |
| Seat | 2796 | "A branch with its own worktree … The unit of parallel capacity" | — |
| Lane | 2802 | "The work one seat takes, in order — a chain through the dependency graph" | N (BPMN swimlane + order theory chain decomposition, Dilworth) |
| Width | 2831 | "How many lanes a body of work permits — the largest set of items with no dependency edge among them" | B (order theory, antichain) |
| Fork point | 2855 | "The commit where a branch left its parent" | — |

### Writing for agents (2862–3142)
| Term | Line | Definition | Prov. |
|---|---|---|---|
| Anchor | 2864 | "A named gathering point for a scattered family … each member CITED by id" | C |
| Vocabulary problem | 2890 | "a thing EXISTS and is unreachable, because it is filed under the author's frame and sought under the seeker's" | B (Furnas et al. 1987); remedy departs: enumeration, not aliasing |
| Promulgation | 2929 | "A rule binds only where it is LOADED" | B (legal doctrine) |
| Age test | 2955 | "Classifying a passage of writing by the event that would make it untrue" (six types: record, standing rule, procedure, preference, working note, tripwire) | — |
| Record | 2963 | "A passage nothing can make untrue … Dated and append-only" | — |
| Standing rule | 2968 | "A passage the product can silently make untrue by moving underneath it" | — |
| Procedure | 2974 | "A passage made untrue by the next person running it and failing" | — |
| Working note | 2985 | "A passage made untrue by the branch merging" | — |
| Shelf | 2990 | "Where a passage is kept, decided by when it must enter an agent's context" | — |
| Mortality rung | 2997 | "Where STATE lives, placed by how it dies … a datum's rung must outlive every promise made about it" | C (time facet B: bitemporality) |
| Override | 3017 | "A deliberate act against an agreed rule, made legal by its record" (four fields: decision, rule suspended, reason, falsifier) | B (internal controls, management override); departs: override is also "the curriculum" |
| Naturalised | 3034 | borrowed term "whose meaning is now held by the terms around it" | B (linguistics) |
| False friend | 3044 | "A word this repo uses that means something materially different in the field it was borrowed from" (gate, actor) | B (linguistics) |
| Occurrence | 3055 | "Something that happened. Most are never recorded" | B (CloudEvents) |
| Event | 3062 | "A data record expressing an occurrence and its context … a *budgeted* vocabulary" | B (CloudEvents); departs: no subscriptions, readers fold the log |
| Touch | 3090 | "Any interaction with a file that produces information about it" | C |
| Drift | 3097 | "A use of a term this glossary marks `_Avoid_`" | N |
| Self-heal | 3105 | "Closing a gap asynchronously to the task that revealed it … proposes and never merges on its own" | N |
| Cadence | 3114 | "What starts a workflow or a check: a person, now (on demand); something happening (on event); or the clock (on schedule)"; "none may pass a stop" | — |
| Trigger | 3137 | "The event that set a segment in motion. Every segment has exactly one" | — |

### Agent psychology (3144–3233)
| Lever | 3157 | "Something that changes what an agent does without changing what it is told" | B (psychology, instrumental) |
| Inert knowledge | 3167 | "Knowledge held but not active in the mode where it is needed … the fix is always a MECHANISM in the firing path" | B (Whitehead 1929) |
| Stance | 3188 | "Whether a piece of writing disposes its reader to *read* it or to *act* on it" | C (tradition: Zeigarnik) |
| Seed | 3207 | "A deliberately incomplete artifact … carrying both the shape it is growing into and the condition that closes it" | C |
| Reconstruction | 3218 | "re-derived each session from an artifact plus a procedure for reading it, never retrieved from a store" | C |
| Opportunistic | 3227 | "work that surfaces from contact rather than from the shared goal set" | B (scheduling) |

### Objects, acts, and instruments (3235–3811) — see §2 for the full account
Objecthood 3242 (B metaphysics) · Agenthood 3254 (C) · Reify/anthropomorphize 3260 (B, polarity inverted) · Affordance 3273 (B Gibson 1979) · Identity 3297 (B IAM) · Capability rent 3327 (B Coase 1937) · Body 3366 (C) · Reach 3391 (C) · Working set 3425 (B Denning 1968) · Assignment 3444 (B staffing/RACI) · Transposition 3470 (B music theory) · Standing and occurring 3512 (B BFO continuant/occurrent) · Modulation path 3551 (B music) · Knowledge base 3574 (B expert systems) · Semantic conformance 3605 (B conformance testing) · Two-axes 3629 (C) · Corner/straight 3638 (B racing) · Frame/viewpoint 3645 (B framing theory) · Wind-tunnel kernel 3653 (C) · Tool-discovery-rung-condition 3663 (C) · Channel-watch 3670 (B ECA rules) · Seatworthiness 3692 (B seaworthiness + Liskov/bisimulation) · Constrained-vocabulary bot 3705 (C) · Prototype-oracle-production arc 3716 (C) · Legibility 3744 (B Lynch 1960) · Near-decomposability 3763 (B Simon 1962) · Room 3779 (C) · Execution-spec 3799 (B ports and adapters).

### Briefs and pages (3813–3946)
| Split-surface | 3815 | "content required to understand or decide living on a different surface than the one the reader is on" | — |
| Storyboard | 3821 | "A scenario drawn beat by beat in the page's grammar" | — |
| Grammar panel | 3827 | "The how-to-read figure a storyboarded page opens with" | — |
| Completed staff work (CSW) | 3832 | "A report to a decider arrives FINISHED … so that the only act left is to approve or decline" | B (US Army, Lerch 1942) |
| Read-across | 3856 | "Applying an established finding to every structurally similar site" | B (regulatory science, aviation) |
| Correction · corrective · preventive | 3877 | three depths of response to a finding | B (ISO 9001 CAPA) |
| Continuous documentation | 3895 | "Deliverable documents derived from an append-only record at read time" | B (continuous delivery) |
| Pinned cut | 3911 | "A projection frozen at a position in the record, and reproducible from that position forever" | B (bitemporality) |
| As-built / as-designed | 3929 | evidenced half vs intent half of a projection | B (engineering document control) |

### Addressing (3948–4040)
Not terms but ID families: Stable IDs (`#N`, `ADR-000N`, `G n`, `A n`, `HANDLE-n`, `d n`, `S n·A m`), Page-scoped IDs (`Q n`), Stop n / gate n, Retired families, Collisions (A, C, G, gate n, S). Rules: "This section is a decoder, not a licence" (3953); "A page-scoped ID never enters a durable record" (3961). No provenance markers.

### The acceptance loop (4042–4108)
PALAD 4044 · Unit 4049 · Carving 4055 · Decider 4061 · Acceptance rule 4067 · Refusal 4073 · Drop 4079 · Durable evidence 4084 · Slice 4089 · Stop (PALAD sense) 4093 · Contract 4100 · Hand-back 4106. None carries a provenance marker (all effectively coined). See §4.

### The organization layer (4110–4187)
Capability 4118 (B, business capability modelling) · Process 4124 (B, BPM) · Operating model 4131 (B, organization design) · Actor 4137 (B, BPM; OPL dimension 3) · Authority 4145 (B, organization theory; OPL dimension 4) · Authority pattern 4153 (B, management by exception etc.) · Design space 4172 (C, Anak's OPL) · Organizational Pattern Language 4180 (B, Alexander). See §5.

### The factory (4189–4273)
The two factories 4195 · Workflow 4202 (B, BPM) · Station 4216 (C) · Decision point 4226 (N, DMN) · Run 4238 (C; BPM "process instance") · Ask 4242 (C) · Gate (factory sense) 4256 (C; "Not BPMN's gateway") · Stop (V2 sense) 4269.

### The DSL (4275–4298)
Semantic model 4279 (Fowler) · Parity 4285 · Organization operation logic 4292.

---

## 2. "Objects, acts, and instruments" (3235–3811)

Header (3237–3240): "Ratified in one sitting, 2026-09-06 ('mint all') … Two recurring wounds produced all of them: status conferred without being earned, and something continuous handled by memory instead of structure."

**Is there a typology of acts (asking, telling, deciding, approving, committing)? No.** Despite the section title, this section contains no speech-act or commitment typology. The only "acts" defined as acts are the two conferring operations *reify* and *anthropomorphize*. The nearest things to an act typology in the repository are elsewhere: (a) PALAD's five edge classes and three-plus-one refusal reasons (§4); (b) the six decision-point types in CLAUDE.md (Scope/interpret, Assessment/evaluate, Direction/decide, Approach/plan, Accuracy/verify, Approval/confirm); (c) the four JudgmentShapes in core.ts (comparison, threshold, selection, approval); (d) a speech-act reference at line 2613 (other researcher's range).

The account, as a chain:

1. **Objecthood** (3242): "The state of being a bounded, identifiable, persisting bearer of a **finite named property-set**, each property sitting on a maturity ladder. Reliability of any unit — agent or not — is the joint maturity of its properties." Departure: "**no essences, no modal properties.** A Karant object is nothing deeper than its matured property bundle"; "an entry claiming Objecthood without naming its set is vacuous."
2. **Agenthood** (3254): "Objecthood **plus the earned status of acting** — a strict subset. The status is conferred by ratification against the standing ladder, never self-declared." Avoid: "agency (imports intent), autonomy (names a capability, not a status)".
3. **Reify / anthropomorphize** (3260): "The two acts that confer the two states" — reify → Objecthood, anthropomorphize → Agenthood; "**inverted polarity.** Ordinary usage treats both as fallacies; here they are neutral operations that can be done well or badly, and the ladder is the line." Guards: "the finite property-set for the first, the earned-standing ladder plus creator≠verifier for the second."
4. **Affordance** (3273): "What an object offers a specific agent under a specific environment — interactability as a property of the object–agent–environment RELATION, never of the object alone." Record discipline: write "X affords A to P under E". Positioned as "the OBJECT-SIDE DUAL of **Authorizer** — capability computed at the point of use, never stored, on either side of the relation."
5. **Identity** (3297): "The what-it-is of a principal … An identity exists only through BINDINGS — **declaration** (asserted socially …), **authentication** (exercised cryptographically …), **attribution** (what a record writes …) — each at its own trust grade and layer, and a claim about 'who' is incomplete without naming which binding carries it." Departure: "declaration is a first-class binding by design".
6. **Body / Reach / Working set / Knowledge base** — the agent decomposed: Body (3366) "The instantiation an agent runs AS … kept distinct from the ROLE it plays (organization) and from the **Knowledge base** and engine it holds (the mind)"; "identity is never constitutive of the body, because if it were, moving would be dying." Reach (3391) "What is within a body's grasp … **declared in advance rather than discovered by trying**"; "Affordance can exceed reach … and reach can exceed affordance". Working set (3425) "The bounded set of context a body must hold RIGHT NOW to make progress". Knowledge base (3574) "The vocabulary, law and procedure a body must hold in order to BE this agent … the MIND, kept distinct from the RECORD (what happened) and from the INFERENCE ENGINE".
7. **Assignment** (3444) — the join: "**this BODY plays this ROLE under this contract, for this span.**" … "the assignment is the only place authority, substrate and obligation meet." **Realization: "none yet, and that absence is the finding."** "`record_bodies` holds body → clearance; the DSL holds roles and RACI parties; `record_events` holds what a body did. Nothing joins them, so 'which unit did this, under what obligation' is currently inexpressible".
8. **Standing and occurring** (3512): "The two kinds of thing a store holds … a standing commitment (vocabulary, law, a role, a clearance) or a completed happening (an event, a message, an act). Which one it is DETERMINES four properties": write authority, change rate, read shape, lifetime. BFO continuant/occurrent, but "BFO classifies ENTITIES; we classify WHAT A STORED ARTIFACT IS ABOUT."
9. Instruments (the remainder): **Capability rent** (3327, make-or-buy priced in dependence; "OWN THE MAPPING … LABEL THE TRUST GRADE"); **Execution-spec** (3799, "A capability — an abstract action-taker … bound to its currently-champion implementation **plus the trial record that justified the binding**"); **Transposition** / **Modulation path** / **Semantic conformance** / **Seatworthiness** (moving a working agent between bodies and checking it at the destination); **Channel-watch** (ECA rule with a "named catalogue of reasons-to-act"; watch-state rungs unwatched → catalogued → watched → attested); **Two-axes** (3629: "Standing (… ad-hoc call → chartered task force → standing unit → department) and implementation form (workflow → skill → DSL → charter) are orthogonal axes of the same unit"); **Wind-tunnel kernel**, **Room**, **Legibility**, **Near-decomposability**.

So: objecthood → agenthood → identity/body/reach/knowledge base → assignment is a coherent ontology of the actor; "acts" is thin (two conferring acts); "instruments" is a mixed bag of capability/binding/verification terms.

---

## 3. "Addressing" and the communication model

In my range, Addressing = naming things with short stable IDs, with three rules: a decoder not a licence ("declare every family so existing records stay readable, then **stop minting**", 3954–3955); page-scoped IDs never enter a durable record (3961); the one family still open is report handles "because it is registered at the moment it is coined — global uniqueness is checkable rather than hoped for" (3976–3979).

The Goffman/Clark participation model the brief asks for exists but upstream of line 2765: Common ground (1838; "borrowed (Clark 1996, 'Using Language' — conversation as joint …)"; "Goffman's participation framework ('Footing', 1979) supplies …" 1848–1850), Goffman 1956 frontstage/backstage (1768–1772), Recipient design (1809), Side sequence (1931), speech-act theory (2613). I did not read those entries; I cannot confirm from my reading that "principal", "ratified participant", "addressee", "bystander", "relay" are defined as headwords — a headword grep for them returned nothing (only "Common ground" matched), so they are at most used inside other entries.

What my range does contribute to actor-to-actor communication: **Ask** (4242, a question raised by a run that a person must answer; since 2026-08-29 "every agent reply ends with a structured ask (what is needed · options · a recommendation · what is NOT needed) or the words 'no asks on you'"); **Completed staff work** (3832); **Channel-watch** (3670); **Room** (3779); **Decider vs Sponsor** (4061–4064).

---

## 4. The acceptance loop and PALAD

Source: .claude/skills/palad/SKILL.md (authority, per CONTEXT 4044–4047). PALAD = "Progressive Acceptance Loop Architectural Decomposition".

**Unit** (SKILL 21–23): "A unit is the span of work that one acceptance ranges over — one set of acceptance criteria in, one decision out. Nothing else defines it: not size, not duration, not how many files it touches."

### States (SKILL 43–52)
| State | The unit has… | Evidence the claim needs |
|---|---|---|
| INTENT | a raw request; acceptance undefined | the request itself |
| ACCEPTANCE_DEFINED | criteria and seams agreed | the written criteria; who agreed them, who must accept, and by what rule |
| CANDIDATE | an attempted artifact | the artifact (diff, doc, draft) |
| VERIFIED | evidence in hand, red or green | the command run and its pasted output |
| ACCEPTED | every decider the rule names has decided | the decision on record under the agreed rule; "an incomplete decision is not this state" |
| BOUNDARY_CLASSIFIED | a named failure mode | the classification + supporting runs |
| DECOMPOSED | a new sub-loop with its own acceptance | the sub-loop's criteria |
| MEASURED | its traversal recorded | a row in LEDGER.md |

"a state claim requires evidence — name what you can point at. No evidence means the unit is in the earlier state." (SKILL 39–41)

### Transitions (SKILL 79–93)
| Transition | Class |
|---|---|
| INTENT → ACCEPTANCE_DEFINED | bound |
| ACCEPTANCE_DEFINED → CANDIDATE | bound |
| CANDIDATE → VERIFIED | bound |
| VERIFIED → CANDIDATE | retry (inside the execution) |
| VERIFIED → ACCEPTED | HUMAN (the gate) |
| VERIFIED → BOUNDARY_CLASSIFIED | bound — after the retry budget (3 reds of the same kind, palad-run step 4) |
| BOUNDARY_CLASSIFIED → DECOMPOSED | bound |
| DECOMPOSED → ACCEPTANCE_DEFINED | bound — each sub-loop gets its own acceptance |
| ACCEPTED → MEASURED | protocol-internal: append the ledger row |
| MEASURED → INTENT | bound — next unit |
| any → INTENT | UNSETTLED — an agreed criterion found false |
| any → MEASURED | HUMAN — dropped; row records the reason |
| VERIFIED → DECOMPOSED | HUMAN — partial refusal; unit was carved wrong |

Five edge classes (SKILL 56–77): Bound, HUMAN, Retry, UNBOUND ("Stop and report it; an invented fallback here becomes a silent wrong answer"), UNSETTLED ("Fires from any state, on *successful* progress rather than on failure").

**Evidence rules** (SKILL 97–116): ordering "Observable reality > deterministic verifier > model judgment > model self-assessment"; "A state change without evidence has not happened"; the canary rule ("an acceptance check is untrusted until it has been watched rejecting something"); "A state claim names where its evidence is"; "Evidence is durable or it is not evidence."

**Refusal routing** (SKILL 120–144): "the reason is the routing" — disbelieved evidence → CANDIDATE; criteria wrong → UNSETTLED → INTENT; no longer wanted → drop → MEASURED; "Part of this is right, part is not" → split (DECOMPOSED), "evidence the unit was carved wrong".

**How a unit splits**: two doors — repeated failure (VERIFIED → BOUNDARY_CLASSIFIED → DECOMPOSED) and partial refusal at the gate (VERIFIED → DECOMPOSED). First carving is judgement, not protocol.

**Acceptance rule** (SKILL 185–201): deciders and rule "agreed at the same moment as the acceptance criteria … before anyone knows how the work will turn out"; default unanimous; "Silence is never approval, under any rule"; "Waiting is not a state".

**What the protocol declines** (SKILL 146–181): concurrency isolation (version control), who works on what (work graph assignment), priority (personal input), cross-unit ordering (work graph dependency / acceptance criterion / UNSETTLED). "A waiting state is deliberately *not* added."

**Binding layer**: "**The layer rule: PALAD instruction files never name execution tooling.**" (SKILL 13). BINDING.md's six-rule contract: Complete, Real, Contracted (handoff contract: entry needs + evidence handed back), HUMAN stays HUMAN ("A binding that automates it is invalid until the ledger shows that authority can move (PALAD §10)"), Machine-executable (modes invoke / reference / tool), Duties beyond transitions mapped. Active binding pocock-v0 maps 13 transitions to skills (grilling, to-spec, implement, tdd, code-review, diagnosing-bugs, …) plus four duties (brief rendering, shared view, plan home, cache). /palad-bind validates five checks (Complete, Real, Contracted, Isolated, Machine-executable), each canaried; swap = change the Active line; "A binding swap is exactly the A/B evidence PALAD §12 wants".

**Ledger**: "A row at **every stop**, not only at completion"; columns Date · Unit · Binding · Path taken · Retries · Outcome · Human touched · Notes; "Append rows; never rewrite history". An acceptance is never un-made — a following row supersedes.

**/palad-evolve**: the loop applied to its own rules — "A gap must cite its wound"; amendments land through the HUMAN gate; every close re-runs layer-rule validation.

Note: references to "PALAD §10" and "§12" point to a source document for PALAD that I did not find in the files I read.

---

## 5. The organisation layer (4110–4187)

Framing (4112–4116): "Borrowed from business-process and enterprise-architecture practice, and from the Organizational Pattern Language Anak designed alongside it. Karant models the workflow tier and below; the two tiers above are named here so a mapping has somewhere to land".

Three tiers: **Capability** ("Something a company must be able to do … stated as *what* and never *how*") → **Process** ("An end-to-end chain of work that crosses workflows and delivers an outcome — Lead-to-Cash …") → **Workflow** (4202). **Operating model**: "How an organization arranges people, process, technology, information and governance to execute a strategy."

**Actor vs role**: Actor = "Who or what performs work — a person, a team, an agent, deterministic software, an external system or organization." "_Avoid_: **role** (a role is a named set of permissions in the clearance ladder, `0003`; an actor is the performer, and the two are independent)". Caution: this glossary sense of "role" (permission set) conflicts with the DSL's `Role` type ("A position, never a name", RACI position) and with Assignment's "A role is a position (the organization layer)". Three senses of role coexist; the glossary has not reconciled them.

**Authority**: "Who or what may decide and act. The dimension that distinguishes an agentic workflow from a human one"; not permission ("that is the RLS layer, and it is about access, not judgement").

**Five authority patterns** (4153–4170): Human Gate · Threshold Delegation · Human-on-Exception · Policy-Constrained Autonomy · Dual Authorization. "The five are not ranked. The order of ADOPTION is: start at Human Gate and move only on recorded evidence that the person changed nothing — which is why the pattern has to be a stated value even when it is the obvious one, or 'chosen' and 'the only thing expressible' look identical in the record." "they are locations in a design space, not rungs on a ladder".

**Design space** (4172): "The eight dimensions any arrangement of work is a point in — purpose, work, actors, authority, information, coordination, control, adaptation. It names trade-offs; it does not prescribe an answer." Coined.

**Organizational Pattern Language** (4180): "The catalogue of named arrangements — authority patterns and their peers in work, coordination, control and adaptation — that a design in the DSL may cite. A catalogue, never a notation".

**Is there a catalogue beyond authority?** Not as the Organizational Pattern Language itself. In this repository the OPL appears only in CONTEXT.md, ADR-0007 and analogy-register.md (grep); only dimensions 3 (actors) and 4 (authority) are cited by number, and only the five authority patterns are enumerated. The other six dimensions have no pattern lists here. The nearest thing to a coordination/control catalogue is docs/record/coordination-patterns-2026-0901.md, a dated record of twelve patterns, each with Source tradition · Check-and-balance encoded · Constraint check · Adapted form · Use when: 1 Hierarchical approval, 2 Separation of duties, 3 Dual authorization, 4 Peer review, 5 Consensus/voting ("Never use agent voting as a decision procedure"), 6 Master–apprentice, 7 Quality circles, 8 Red teams, 9 RACI, 10 Dispatch-and-continue with homecoming junction (sponsor's coin), 11 Multiagent debate, 12 SOP-structured assembly line. Adaptation patterns live as the standing-unit maturity ladder (ad-hoc call → chartered task force → standing unit → department; clan off-ladder) with Charter, Registration, Standing, Licenses, Liability, Dissolution mapped to rungs (standing-unit-ladder §3). The original OPL document itself is not in this repository.

---

## 6. The DSL as code (src/lib/dsl/)

**Declarations (core.ts)**
- `STATIONS` (33–45): trigger, perceive, interpret, reconstruct, evaluate, decide, plan, execute, verify, confirm, continue.
- `JudgmentShape` (65): comparison | threshold | selection | approval — "named for the judgment and not the widget"; "a DEFAULT, not a law … the shape finally belongs to the ASK INSTANCE".
- `LineDecision` (67–92): `{id, at, surface?, authority?, parties?}`.
- `AuthorityPattern` (94–99): human_gate | threshold_delegation | human_on_exception | policy_constrained | dual_authorization. "ABSENT means 'not yet decided' (behavior defaults to human_gate); an explicit 'human_gate' means CHOSEN".
- `PartyKind` (140): person | agent. `Role` (142–149): `{id, responsibility, filledBy?}` — "Omitted means BOTH — the agent-equivalence default."
- `DecisionParties` (152–165): `{accountable?, consulted?, informed?, independentOf?}`.
- `DslLine` (167–187): `{id, stations, decisions, roles?, performers?}`; `line()` builder with `const` type parameter and `NoInfer` so a decision on an unwalked station fails tsc.

**compile()** (238–331) produces only `{id, uses:number[], decisions:{id,at}[]}` — "EXACTLY the shape WORKFLOW_TYPES exports today". It throws on: non-ascending stations; decision at an unwalked station; performer on an unwalked station or undeclared role; party reference to an undeclared role; `independentOf` undeclared; accountable role that is also in `independentOf` ("self-assessment. A role cannot answer for a judgement of its own work.").

**Projections** (all outside compile so parity holds): `authorities()` decisionPointId → explicit pattern only; `surfaces()` → default shape; `roles()` lineId → roles; `performers()` `<line>.<station>` → role; `parties()` decisionPointId → DecisionParties; `canBeFilledBy(role, kind)` → true unless `filledBy` excludes it.

**What parity proved** (ADR-0005; lines.ts header): `compile(DSL_LINES)` deep-equals `WORKFLOW_TYPES` in v2-model.ts for every workflow (ten at the ADR, eleven since 2026-09-14), `npm run dsl-parity-checks` (15 checks, canaried), with a second judge in migration 0060's CHECK. It proved fidelity only: "The finish line says nothing about whether the DSL is *pleasant*, only whether it is *faithful*". Measured invariants: "only two structural invariants hold — stations strictly ascending, and every decision on a station its line walks."

**Agent modelling comments** (core.ts 101–133): "Anak's ruling, 2026-08-31: do NOT lower this file's abstraction to model agents. Borrow the abstractions an ORGANIZATION already uses for its members — role, responsibility, who answers for a decision — and let an agent fill them, on the strength of AGENT EQUIVALENCE: an agent is shaped like a person in every property this layer cares about, and differs in exactly one, which is that it is not a person." "THE BORROW IS RACI". "AN ORG CHART IS A DECLARATION, NOT AN ACCESS-CONTROL LIST." Independence rule history: the first automatic rule (performer may not be accountable at the same station) refused the dogfood line; replaced by declared `independentOf` because "Subject-hood is not modelled here".

**Instances**: lines.ts — the eleven product workflows (shapes declared only on feature_development); our-loop.ts — `FINDING_LOOP` (finder, classifier, sponsor[person]; decisions what_kind [human_on_exception, independentOf finder] and what_it_means [human_gate]); internal-lines.ts — `MIGRATION_WALK` (author, sponsor[person]; four human_gate decisions, one at execute "measured, not designed"; oracle is "A RECORDED RUN" rather than parity). scenario.ts — `showcaseFor()`, which derives what the org model can say about an ask sequence and emits `findings[]` for what it cannot (ask order, multiplicity, interruptions with `decision: null`, per-ask shape override, payloads, pacing). canary.ts — five `@ts-expect-error` type canaries.

**Is it used by running product code? Barely.** Importers outside the folder (grep): two prototype pages (`src/app/(app)/solver-showcase/*`, `solver-live/LiveClient.tsx`, importing FEATURE_DEVELOPMENT, stationNumber, decisionPointId, showcaseFor) and two check scripts (dsl-parity-checks.mts, s14-dsl-org-checks.mts). `v2-model.ts` contains no reference to the DSL — the literal is still the source the product runs on; the ADR-0005 "flip" (delete the literal) has not happened. Nothing reads `authorities()`, `roles()`, `performers()` or `parties()` at runtime. CONTEXT 2944–2945 says the same of our-loop.ts: "governs how a finding travels and is reachable from nothing loaded at session start." All five non-default authority values are declared; only human_gate and human_on_exception are used, and none is enforced.

---

## 7. Test of the owner's recollection

"Business DSL" and "semantic families" as phrases: absent (0 hits). The eight family names are close to the **Design space** dimensions (purpose, work, actors, authority, information, coordination, control, adaptation): Purpose, Work, Information, Coordination, Control match; Participants ≈ actors + authority; Operations and Commitments have no dimension; "adaptation" is in the repo and not in the recollection.

| Remembered word | In repo? | Under what name / where |
|---|---|---|
| goal | yes | **Goal** headword (226), `G n` IDs (3970) — work-graph sense |
| objective | not as a noun | only "Objective / personal boundary" (157), adjective sense |
| outcome | no headword | used in prose (Process "delivers an outcome"; PALAD ledger column) |
| workflow | yes | **Workflow** (4202); DSL `line()` |
| task | avoided | Unit `_Avoid_: task, ticket, story, item` (4053) |
| decision | yes, narrowed | **Decision point** (4226); `LineDecision`; **Ask** is the instance |
| actor | yes | **Actor** (4137) |
| role | yes, three senses | permission set (4141), DSL `Role` position, Amanuensis "(role, per-act)" (485) |
| capability | yes, two senses | business **Capability** (4118); action-taker in **Execution-spec** (3799), **Capability rent** |
| authority | yes | **Authority**, **Authority pattern** (4145, 4153); `AuthorityPattern` |
| artifact | no headword | PALAD CANDIDATE evidence; Seed; used 29× in prose |
| evidence | yes | **Durable evidence** (4084); **Evidence grammar** (634); PALAD evidence rules |
| context | avoided as a term | Knowledge base `_Avoid_: context`; **Working set**, **Reach** instead |
| trigger | yes | **Trigger** (3137); station 1 |
| event | yes | **Event** / **Occurrence** (3055–3062) |
| dependency | no headword | work-graph edges; **Width**, **Lane**; PALAD says dependencies live in the work graph |
| wait | explicitly refused | "A waiting state is deliberately *not* added" (SKILL 180); **Stop**, **Ask** |
| sequence | partial | `/work-graph sequence`; strictly-ascending stations; **Process** = "sequence of workflows" |
| parallel | partial | **Lane**, **Width**, **Seat**; pattern 10 dispatch-and-continue |
| policy | no headword | authority value `policy_constrained`; Standing rule `_Avoid_: policy` |
| constraint | yes, other senses | **Constraint (lens sense)** (205), **Binding constraint** (1156); Contract's "constraints" |
| permission | avoided | Authority `_Avoid_: permission (that is the RLS layer)`; clearance ladder |
| escalation | avoided | CSW `_Avoid_: escalation`; Cadence: expiry "TRANSMUTES (a nudge becomes an escalation)" |
| exception | yes, different | **Override** (`_Avoid_: exception (unrecorded)`); `human_on_exception` |
| state | yes | PALAD states; **Standing and occurring**; **Explicit state** (150) |
| resource | avoided / other | Objecthood `_Avoid_: resource`; **Resource algebra** (2494) |
| capacity | partial | **Seat** = "unit of parallel capacity"; "width is not capacity" |
| metric | no | — (MEASURED state; ledger) |
| approve | partial | JudgmentShape `approval`; decision type Approval·confirm; Decider `_Avoid_: approver` |
| authorize | partial | **Authorizer** (449); Dual Authorization |
| accept | yes | ACCEPTED, **Acceptance rule**, **Decider** |
| reject | renamed | **Refusal** (`_Avoid_: rejection, veto`) |
| assign | yes | **Assignment** (3444) — unrealized |
| sign | no | CSW "sign or decline" only |
| publish | no headword | **Promulgation** is the nearest (rule in force only where loaded) |
| release | no | decision id `release_readiness` only |
| empire | no | 0 hits |
| court / core | no | 0 hits for court; nearest: **Sponsor** as sole sovereign ("Under one sovereign — Anak charters and revokes", standing-unit-ladder 166) |
| committee | no | nearest: chartered task force / standing unit / department; **Room**; consensus pattern (rejected as a decision procedure) |

A Commitments family as a typed list of acts does not exist. Commitment appears as "standing commitment" (3514, 3671) and as **Obligation** (947, not read). The owner's business DSL was not developed in this repository; ADR-0007 records that naming the DSL "Organizational Pattern Language" was considered and rejected.

---

## 8. Distinctive commitments, as propositions

1. Vocabulary is borrowed with its definition, or coined, never borrowed and redefined; every term records provenance (ADR-0007 parts 1–2).
2. A catalogue is not a notation: "the DSL is what a choice is written in, the pattern language is what is chosen from" (4183–4184).
3. Agent equivalence: organisation-level abstractions (role, responsibility, accountability) are kept, and an agent fills them; a role open to both kinds is the default (core.ts 104–112, 136–139).
4. A declaration is not enforcement: "AN ORG CHART IS A DECLARATION, NOT AN ACCESS-CONTROL LIST" (core.ts 126); a decision point is "A classification, **not** an enforcement" (4229); binding force lives in RLS and `run_gates`.
5. Authority starts at Human Gate and moves only on recorded evidence that the person changed nothing; absent ≠ chosen (4159–4162; core.ts 75–79).
6. Authority (judgement) is distinct from permission (access); actor is distinct from role (4141, 4150).
7. Whoever produced the subject of a judgement may not answer for it; independence is declared, not inferred (core.ts 303–308).
8. Exactly one accountable or none; absent means not yet assigned (core.ts 276–281).
9. A state claim requires evidence, names where it is, and the evidence must be durable; otherwise the unit is in the earlier state (PALAD SKILL 39–41, 104–116).
10. A check is untrusted until watched rejecting something (canary rule, SKILL 101–103).
11. Silence is never approval; waiting is not a state (SKILL 197–201).
12. Acceptance rule and deciders are fixed before the outcome is known (4067–4070).
13. Protocol never names tooling; tooling binds through a validated, swappable contract (SKILL 13; BINDING.md).
14. Status is earned, not declared: Agenthood "conferred by ratification against the standing ladder, never self-declared" (3255–3256).
15. Capability is computed at the point of use, never stored: affordance is a three-place relation (3273–3289); reach is declared before the attempt (3393).
16. Identity exists only through bindings with trust grades (3300–3304); identity is never constitutive of the body (3370).
17. Standing vs occurring determines write authority, change rate, read shape and lifetime together (3512–3520).
18. A rule binds only where it is loaded (2930); an event vocabulary is a closed, budgeted set (3063–3065).
19. A DSL earns adoption by reproducing what it replaces (ADR-0005); a process is ready for the DSL "when its INPUTS CAN BE LISTED, not when it feels mature" (internal-lines.ts 38–39).
20. The organisation layer may never name infrastructure (4294–4296; core.ts 7–13).

---

## 9. Independent interpretation

**Theory of organisation embodied.** A control-and-accountability theory, not a coordination-by-commitment theory. Its intellectual sources are internal control and audit (separation of duties, four-eyes, management override, CAPA), RACI, management by exception, and BPM's station/gate picture. An organisation here is: positions (roles) that perform fixed-order stations; a small number of declared places where judgement is underdetermined; a stated pattern for who exercises that judgement; and an evidence discipline that decides whether any claimed state is real. Trust is a ladder climbed by recorded evidence (authority adoption, standing rungs, watch-state rungs, seatworthiness). The agent is admitted by analogy to a person and then decomposed more finely than a person ever is (identity bindings, body, reach, working set, knowledge base, engine).

**Easy to express.** Who performs a step, who answers for a decision, who is consulted or told, who must be independent; where a human decision sits and what shape it has; whether an authority setting was chosen or merely defaulted; what state a unit of work is in and what proves it; why a refusal happened and where it routes.

**Hard or impossible to express.**
- Any act typology: ask, tell, promise, delegate, commit, authorize, publish. There is no commitment or obligation object between two actors in my range; delegation chains are out of scope ("issue #92's Delegation pattern").
- Relations between units: dependency, waiting, priority, parallelism are deliberately pushed to the work graph.
- Loops, branching, revisits: a line is strictly ascending; scenario.ts records that real ask order, multiplicity and interruptions fall outside it.
- Thresholds and policies as content: `threshold_delegation` and `policy_constrained` are names with no bound or policy attached.
- Institutions above a line: no team, department, committee, court or hierarchy construct in code; the standing ladder is prose.
- The join of actor, role, contract and span (Assignment) — named and admitted unrealized.
- Purpose, information, control and adaptation dimensions of the Design space have no DSL fields at all.

**Category problems worth flagging.**
- "Role" has three incompatible senses (permission set; RACI position; per-act role).
- "Capability" has two (business what-must-be-done; abstract action-taker).
- "Gate" and "stop" each have two local senses, acknowledged.
- The section title "Objects, acts, and instruments" promises an act theory it does not deliver.
- PALAD's unit lifecycle and the eleven stations are two state machines over work with no stated mapping between them (PALAD unit states vs a run's station position); semantic-alignment and migration_walk walk stations while PALAD walks states.

**How far the code got versus the vocabulary.** The vocabulary is several hundred terms; the executable organisation model is about 400 lines declaring stations, decisions, four shapes, five authority names, RACI parties and one independence check. It is proven faithful to a static literal, used by two prototype pages and two check scripts, enforced nowhere at runtime, and the literal it was meant to replace is still the product's source. Two internal lines (finding loop, migration walk) are the only uses of roles, performers, parties and non-default authority. PALAD is the more complete mechanism, but it is a prose protocol run by an agent reading skill files, with a markdown ledger; none of it is code. The most mature executable authority in the repository is not in the DSL at all: it is the database (RLS clearance ladder, `run_gates`), which the DSL explicitly does not touch.
