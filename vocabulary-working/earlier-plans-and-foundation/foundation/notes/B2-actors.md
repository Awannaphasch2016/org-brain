# B2 — Actors, roles and authority (Stage B concept table)

Builder B2, 21 Dec 2026. Read-only. Every quoted definition was opened in its source. Source tags:

- **K** = `karant/CONTEXT.md`; **K-dsl** = `karant/src/lib/dsl/core.ts`; **K-0003** = `karant/supabase/migrations/0003_roles.sql`
- **SS** = `ss-automation/.claude/` (`kernel/glossary.yaml`, `kernel/aspects.yaml`, `kernel/executors.yaml`, `agents/registry.yaml`, `CLAUDE.md`)
- **OB-G** = `org-brain/GLOSSARY.md`; **PS** = `lib/platform-schema.mjs`; **BUS** = `docs/agent-bus/schema.sql`; **AUTH** = `lib/authority.mjs`; **CMD** = `lib/commands/index.mjs`

The family in one paragraph. A **person** or a chartered non-person actor has an **identity**, known through **bindings**. An identity is a **member** of an **organisation**, fills **roles** and takes **parts** in units of work, each through an **assignment**. What runs is a **body**. For one unit of work a body gets a **loadout**, which may only narrow. What the identity may do is **authority**, held as **authority records** (for a non-person actor, **licences**), computed at use by the **authorizer**, and written each time in an **acted-for record** naming the **sponsor**. The root is the **sovereign**'s founding **charter**.

## 1. Concept entries

Thirty-one entries, one block for four work-family words, and one ruling against adoption. Where a line of the format does not apply it is left out.

#### ACTOR  (family: actors)
Definition: Anything that performs an act: a person, a platform agent, a delegate agent, a phase agent, a sub-agent, the platform's own code, or an external system. A classification, not a row.
Kind (D1): none; it classifies who performs a happening      Stored or derived: the kind is stored on the identity or the unit definition
In Karant: Actor — "Who or what performs work — a person, a team, an agent, deterministic software, an external system or organization." (K:4137-4139)
In SS Automation: absent; "agents" are "ACTIVATION PATTERNS … Concepts that produce behavior when instantiated" (SS `kernel/executors.yaml`:25-26)
In Org Brain: "who acted (a person, a **delegate agent** and its key, or a **platform agent** by name through a command)" (OB-G:79); realised as `acted_for_records.actor_kind` (PS:1056, 1821)
Conflict: same word, wider in Karant, where a team and an organisation are actors.
Resolution: Karant's word, narrowed: a team or organisation acts only through one actor.
Identity and relations: an Actor IS an Identity, or an Intelligent unit running under exactly one Identity. An act IS PERFORMED BY exactly one Actor.
Invariants: every recorded act names one actor id; a performer with no identity of its own is recorded by run and fingerprint as well.
Open question for the owner: none

#### PERSON  (family: actors)
Definition: A human being. The only kind of identity that can be sovereign, sponsor or accountable, and the only original holder of authority.
Kind (D1): record      Stored or derived: stored
In Karant: `PartyKind = "person" | "agent"` (K-dsl:140); "_Avoid_: user (names an authenticated account only)" (K:3321)
In SS Automation: absent
In Org Brain: no glossary entry; realised as `users` (PS:137-140)
Conflict: Org Brain's table says "user", which Karant keeps for one sign-in account.
Resolution: "person". A "user" is one binding.
Identity and relations: a Person IS an Identity of kind person.
Invariants: sovereign, sponsor and accountable-person fields accept only persons.
Open question for the owner: none

#### IDENTITY  (family: actors)
Definition: The lasting "who" of an actor: one record that stays the same across every body, role, loadout, key and account, and to which acts, commitments and authority attach. It is an id, a kind, a name and its bindings, and nothing else.
Kind (D1): record      Stored or derived: stored
Maintained or achieved (D4), evidence or declaration (D5): maintained; by declaration (registration by someone entitled to charter)
In Karant: Identity — "The what-it-is of a principal … An identity exists only through BINDINGS — **declaration** … **authentication** … **attribution** … each at its own trust grade and layer" (K:3297-3304); "identity is never constitutive of the body, because if it were, moving would be dying" (K:3370-3371)
In SS Automation: Identity — "Criteria for what makes an entity THE SAME across time or mutation." (SS `kernel/glossary.yaml`:636-641): a different concept
In Org Brain: "The name is the identity; the Claude session behind it can be replaced." (OB-G:14); "Identity is the agent's **name** and **role**." (`docs/agent-bus/README.md`:65); Agent identity — "A **platform agent**'s own accounts outside Org Brain" (OB-G:33-34); realised as `agents` in the bus database (BUS:5-18) and `users`
Conflict: same word, four meanings: who (Karant); sameness (SS Automation); name plus role (bus README); external accounts (Org Brain glossary).
Resolution: Karant's wins. SS Automation's becomes "sameness criterion"; Org Brain's "agent identity" becomes "agent accounts" (bindings); the README sentence is replaced (section 5, answer a).
Identity and relations: identified by one actor id. An Identity HAS many Bindings; HOLDS many Assignments and Authority records; HAS at most one Charter per Organisation; RUNS IN many Bodies over time.
Invariants: the record carries no role, body, engine, loadout or key; an actor id is minted in one registry and never reused; kind is fixed; a suspended identity is refused everything; retiring ends bindings and licences and keeps the record.
Open question for the owner: none

#### BINDING  (family: actors)
Definition: A recorded link between an identity and one way it is named or proven somewhere: a declared name, a sign-in account, a key. Each carries its grade of trust.
Kind (D1): record      Stored or derived: stored, with start and end
Maintained or achieved (D4), evidence or declaration (D5): a declared name by declaration; an account or key by evidence (the provider's check)
In Karant: the bindings of Identity (K:3299-3304); "OWN THE MAPPING … LABEL THE TRUST GRADE (a rented binding is `authenticated:telegram`, never bare 'authenticated')" (K:3331-3334); "account (one binding, not the identity)" (K:3321-3322)
In SS Automation: absent
In Org Brain: `external_identities (provider, tenant, external_id)`, people only (PS:141-147); `agent_identities` (OB-G:36); the account key; the bus name
Conflict: different words, same meaning.
Resolution: Karant's word, one shape for every kind of identity. Karant's third binding, attribution, is not a row: it is the actor id written on a record, at the grade of the binding that established the actor for that act.
Identity and relations: identified by (provider, provider tenant, external id). A Binding BELONGS TO exactly one Identity. A Key IS a Binding.
Invariants: one external id maps to at most one identity at a time; a binding is ended and re-made, never re-pointed; every act records which binding established its actor.
Open question for the owner: none

#### BODY  (family: actors; merges session and runtime instance)
Definition: What actually runs: one instantiation of an actor, being a process on a machine with the credentials and network reach mounted there. For a platform agent, one Claude session on one host.
Kind (D1): happening (the running) and its record      Stored or derived: stored
Maintained or achieved (D4), evidence or declaration (D5): declared today; attested once "the image digest makes `body` ATTESTED rather than declared" (K:3383-3384)
In Karant: Body — "The instantiation an agent runs AS — a machine, a process, an envelope with credentials and egress — kept distinct from the ROLE it plays (organization) and from the **Knowledge base** and engine it holds (the mind)." (K:3366-3369)
In SS Automation: absent
In Org Brain: "session" (OB-G:15); `agent_sessions`, "At most one live … session per agent" (BUS:22-36). A second `agent_sessions`, in the platform database, is a phase agent's session for a project step (PS:495-502).
Conflict: different words, same meaning; one table name for two things.
Resolution: "body" is the concept, because it includes machine and credentials, which an audit needs. "Session" stays as the everyday name of a platform agent's body. "Runtime instance" is not used.
Identity and relations: identified by session id plus host. A Body RUNS exactly one Identity; an Identity HAS at most one live Body; a Body CARRIES one Loadout per unit of work.
Invariants: no act without a recorded body; a body never holds a key issued to another identity; ending a body ends no assignment and no commitment.
Open question for the owner: none

#### INTELLIGENT UNIT  (family: actors; Org Brain's phase agent and sub-agent are its two kinds)
Definition: A model paired with instructions, tools and a harness, treated as a black box behind a contract. It does the thinking in any non-person actor and has no identity unless chartered. A **phase agent** is the unit that carries out one step of a customer's project. A **sub-agent** is a child run started by another actor, living only inside its parent's run.
Kind (D1): record (definition), happening (each run)      Stored or derived: definition stored; fingerprint derived
In Karant: Intelligent unit — "Anything that pairs an LLM — the thinking unit — with infrastructure and a pattern, treated as a black box behind a contract" (K:730-732); "a thing earns agenthood only if it needs autonomy, longevity, or concurrency — otherwise it stays a function" (K:471-472); sub-agent definitions, "You implement. You do not certify." (`karant/.claude/agents/builder.md`:8)
In SS Automation: agent type, for example `coder` with `capabilities`, `principles`, `skills`, `tuple_binding`, `model_preference` (SS `agents/registry.yaml`:14-36)
In Org Brain: Phase agent (OB-G:43-44); Subagent — "A child session that a **phase agent** starts … It exists only inside that phase agent's run." (OB-G:104); a grader's "version is its fingerprint: a hash of its instructions, the skills and company knowledge it loads, its model and its reasoning effort" (OB-G:119)
Conflict: different words, same meaning.
Resolution: Karant's word as the genus; Org Brain's two words kept as kinds, "sub-agent" widened to a child of any actor; SS Automation's "agent type" becomes "unit definition"; the fingerprint applies to every unit.
Identity and relations: identified by the fingerprint of its definition. An Intelligent unit RUNS UNDER exactly one Identity (the one that launched its run). A Phase agent PERFORMS AT one Station. A Sub-agent HAS one parent run.
Invariants: a unit without identity holds no licence, owes no commitment, and cannot be sponsor, decider or accountable; a parent and its sub-agent are one identity, so between them they never satisfy "the judge is not the doer".
Open question for the owner: are phase agents compared by fingerprint only (my ruling), or should each hold a lasting identity?

#### PLATFORM AGENT  (family: actors)
Definition: A named, lasting AI worker that builds and runs Org Brain itself: an intelligent unit with an identity and a charter.
Kind (D1): record      Stored or derived: stored
In Karant: nearest is the racing sense of seat, "a seat IS a driving position at a team" (K:2595)
In SS Automation: absent (no lasting actor)
In Org Brain: Platform agent — "A named AI worker that builds and runs Org Brain itself and takes its work from the agent bus" (OB-G:14); `agents` in the bus database (BUS:5-18)
Conflict: none on the word. The bus `agents` table and the platform `agents` table (delegate agents, PS:688) share a name.
Resolution: kept.
Identity and relations: a Platform agent IS an Identity; HAS one Charter per Organisation; HAS one Sponsor per act.
Invariants: those of Identity and Charter.
Open question for the owner: none

#### DELEGATE AGENT  (family: actors)
Definition: An AI actor that a person registered and gave some of that person's own decisions to, under licences.
Kind (D1): record      Stored or derived: stored
In Karant: absent; "delegation vocabulary [is] reserved for #45" (K:1271-1272)
In SS Automation: absent
In Org Brain: Delegate agent — "An AI agent that a person registered in the product and gave some of their own gate decisions to, through a key and grants. Its decisions count as that person's." (OB-G:49); `agents`, `agent_keys`, `agent_grants` (PS:688-722)
Conflict: none.
Resolution: kept. It differs from a platform agent in purpose, not in mechanism (section 5, disagreement 4).
Identity and relations: a Delegate agent IS an Identity; HOLDS many Licences; BELONGS TO one Organisation.
Invariants: every act cites a licence in force.
Open question for the owner: none

#### CHARTER  (family: actors; with agenthood)
Definition: The founding record that brings a standing thing into being and binds it: purpose, duties, bounds, and who granted it. An actor's charter also names the accountable person, the bound on what the actor can affect, and what triggers revocation. An identity with a charter in force has agenthood.
Kind (D1): record      Stored or derived: stored, versioned; agenthood is a projection
Maintained or achieved (D4), evidence or declaration (D5): by declaration, by the sovereign or someone the sovereign entitled
In Karant: Agenthood — "granted by **charter** (declared purpose, capabilities, duties), requiring **registration** in a registry to have **standing**, holding **licenses** …, bearing **liability** (blast radius traced to the charter), and ending in **dissolution**" (K:465-470); Charter — "The rules document that binds every run of a skill" (K:682-683)
In SS Automation: absent
In Org Brain: absent as a word; informally `agents.role` and `agents.responsibilities` (BUS:8-9)
Conflict: same word, three subjects (a skill, an actor, the organisation's root); one meaning underneath.
Resolution: one meaning, always written "charter of X". "Agenthood" names the status and is not stored.
Identity and relations: a Charter FOUNDS exactly one subject (an Identity, a Skill or an Organisation); NAMES one accountable Person; IS GRANTED BY the Sovereign or a holder of a licence to charter.
Invariants: no licence to a non-person identity without a charter in force; a charter changes only as a new version by its grantor, never by its subject (REPORT rule R5); revoking a charter revokes every licence under it.
Open question for the owner: none

#### ORGANISATION  (family: actors; with tenant)
Definition: A body of members with its own roles, projects and authority records: the boundary inside which derived authority is valid.
Kind (D1): record      Stored or derived: stored
In Karant: no headword; `org_members` (K-0003:40-41)
In SS Automation: absent
In Org Brain: `organizations`, type `internal` or `client` (PS:148-153); "the organisation comes from [the place], never from the person" (AUTH:131-132)
Conflict: "tenant" in Org Brain is not an organisation: it is the provider's namespace of a binding, such as a Slack workspace (PS:145).
Resolution: "organisation". "Tenant" only as "provider tenant".
Identity and relations: an Organisation HAS many Memberships and Roles; HAS exactly one founding Charter.
Invariants: every authority record that is not platform-wide names one organisation; an act lands in exactly one.
Open question for the owner: none

#### MEMBERSHIP  (family: actors)
Definition: An identity's standing belonging to one organisation, for a span. The first authority record anyone holds there.
Kind (D1): record      Stored or derived: stored with history
In Karant: `org_members` (K-0003:40-41)
In SS Automation: absent
In Org Brain: no entry; "a person's membership of an organisation" is an authority record (OB-G:94); `memberships` (PS:154-159). The Slack "member account" of a platform agent (OB-G:34) is a binding, not this.
Conflict: none. Today only people are members.
Resolution: kept; any kind of identity may be a member, and the kind stays visible.
Identity and relations: identified by (organisation, identity). A Role assignment REQUIRES a Membership in force.
Invariants: at most one in force per (organisation, identity).
Open question for the owner: should platform agents be recorded as members of the internal organisation? Today it is implicit (`internalOrganizationId`, CMD:140).

#### ROLE  (family: actors; the institutional role)
Definition: A position in an organisation: a named, standing set of responsibilities that an identity fills for a span. It may bring authority, and it is never part of who the identity is.
Kind (D1): record      Stored or derived: stored
In Karant: "A role is a position (the organization layer)" (K:3446); `Role {id, responsibility, filledBy?}`, "A position, never a name" (K-dsl:142-149); "AN ORG CHART IS A DECLARATION, NOT AN ACCESS-CONTROL LIST" (K-dsl:126). Against that: "a role is a named set of permissions in the clearance ladder" (K:4141); "Amanuensis (role, per-act)" (K:485)
In SS Automation: "CORE AGENTS (Primary development roles)" (SS `agents/registry.yaml`:11): a unit definition
In Org Brain: role and job role (OB-G:94); `role_assignments` (PS:170-181), `memberships.job_role` (PS:291); for platform agents, free text `agents.role` (BUS:8)
Elsewhere: mcp-roles: a named set of MCP servers chosen at launch.
Conflict: same word, six meanings and more (section 2).
Resolution: position, the owner's latest ruling in two places. The rest are renamed in section 2. Org Brain's role and job role are both roles.
Identity and relations: identified by (organisation, name). A Role IS FILLED THROUGH many Assignments; MAY CARRY authority; STATES which kinds of identity may fill it (Karant's `filledBy`).
Invariants: never a column of an identity; a vacant role owes and decides nothing ("a phase nobody is named for is decided by nobody", AUTH:195-196).
Open question for the owner: none

#### ASSIGNMENT  (family: actors)
Definition: The record that one identity fills one role, or takes one part in one unit of work, under a stated contract, for a span. It is what makes someone nameable as owing something.
Kind (D1): record      Stored or derived: stored with start and end
Maintained or achieved (D4), evidence or declaration (D5): by declaration of someone entitled to assign; taking it is the assignee's own act
In Karant: Assignment — "**this BODY plays this ROLE under this contract, for this span.**" (K:3444-3446); "_Realization_: **none yet, and that absence is the finding.**" (K:3458). Older use: "ASSIGNMENT (horizontal) — which projects you are on at all" (K-0003:26)
In SS Automation: absent
In Org Brain: `role_assignments`; "named to approve a step of a project" (OB-G:94); a bus work item with `agent_id` and `claimed_session_id` (BUS:73, 80)
Conflict: Karant's wording joins the body. Bodies are replaced, so a commitment joined to a body dies with it.
Resolution: Karant's word and its contract-and-span shape, with the identity in place of the body; the body is recorded on the claim and on each act (section 5, disagreement 1).
Identity and relations: an Assignment JOINS one Identity to one Role, or to one Part of one Unit of work. A Body WORKS UNDER one Assignment at a time.
Invariants: every open commitment points to an assignment in force; when one ends, each open commitment is re-assigned or released by a recorded act, never inherited silently.
Open question for the owner: none

#### PART  (family: actors)
Definition: What an identity does in one unit of work. Five parts: requester (asked for it), doer (performs it), judge (gives a verdict), decider (accepts or refuses), consulted (asked for advice first).
Kind (D1): record, as an assignment      Stored or derived: stored
In Karant: "Responsible — performs the work / Accountable — answers for the outcome; exactly one, or none / Consulted … Informed" (K-dsl:116-119); Decider — "A named person whose decision the unit's acceptance rule counts" (K:4062-4064); `independentOf` (K-dsl:164)
In SS Automation: `tuple_binding: {slot, effect}` (SS `agents/registry.yaml`:33-35): a slot of thinking, not of work
In Org Brain: "The claimant never discharges its own obligation" (OB-G:99); grader against writer (OB-G:109)
Conflict: no shared word; Karant says "role, per-act", and "party" for whoever fills the slot.
Resolution: "part" (reader W6's word) is kept: each owner word names one part or the filler, none names the kind. The values are the owner's. "Reviewer" is dropped: it means judge or consulted, and both projects list it under Avoid (K:4065; OB-G:110). Sponsor is not a part.
Identity and relations: a Part IS TAKEN THROUGH one Assignment. A Unit of work HAS one doer in force, many judges, deciders per its acceptance rule.
Invariants: in one unit of work the decider is not the doer and the judge is not the doer, by identity; a decider's act is not made with a credential the doer's body can read; a judge needs an admission, a decider needs authority.
Open question for the owner: none

#### SEAT, STATION, LANE, STREAM  (work-family words, ruled on only where they touch actors)
Seat: "A branch with its own worktree … The unit of parallel capacity" (K:2796-2798), and also "A seat is a CASTING — which person a session is driven by, declared and social." (K:3385-3386). The capacity sense stays, in the work family. The casting sense is covered here by platform agent, sponsor and a binding of grade "declared".
Station: "One of the eleven positions a workflow may walk … A label, never authority." (K:4216-4218). A Role PERFORMS AT a Station; a station grants nothing.
Lane: "The work one seat takes, in order" (K:2802-2803); a second live use splits work by kind of actor, "Anak set up two lanes: his, which holds judgement, and the agent's" (`karant/scripts/lane.mjs`:9-10). The glossary sense stays; the split is a role's `filledBy` and Org Brain's "decided by a person only" (OB-G:68-69).
Stream: "A branch that carries one piece of work" (K:2788-2789). Not an actor concept.
Open question for the owner: is "seat" wanted for the pairing of one platform agent with one person? I see no gap that needs it.

#### STANCE  (family: actors)
Definition: The way of thinking a unit is told to adopt for one step, such as critic, planner or explorer. Instruction text: it advises and cannot bind.
Kind (D1): record (text)      Stored or derived: stored in a unit definition; recorded per run only through the loadout fingerprint
In Karant: absent
In SS Automation: "Activation Patterns: Agents as 'how-to' patterns (coder, researcher, reviewer)" (SS `CLAUDE.md`:369). Not Aspect, which is a "Cross-cutting concern bundle containing principles + skills + strategy bias" (SS `kernel/glossary.yaml`:783-788)
In Org Brain: absent
Conflict: the assignment equates stance with Aspect; the source does not. An Aspect is a concern (visual fidelity); an activation pattern is a way of working.
Resolution: "stance" (W6's word) over "activation pattern", which names a mechanism and was SS Automation's definition of "agent". Aspect is kept unchanged, in the reasoning family. Both are soft slots of a loadout.
Identity and relations: a Loadout INCLUDES at most one Stance and many Aspects.
Invariants: no rule that must hold is carried only by a stance, an aspect or a skill.
Open question for the owner: none

#### SKILL  (family: actors; with principle-absorbing skill and meta-skill)
Definition: A packaged method an actor loads when a task calls for it. It makes the right path easier and enforces nothing.
Kind (D1): record      Stored or derived: stored, versioned by hash
In Karant: a skill's SKILL.md is its charter, "read as constitution, not documentation" (K:682-684)
In SS Automation: Skill — "Auto-discovered knowledge module for domain-specific expertise." (SS `kernel/glossary.yaml`:124-129); "**Skill Crystallization**: When instantiation patterns stabilize → crystallize into domain skill" (SS `CLAUDE.md`:417)
In Org Brain: a kind of knowledge record; part of a grader's fingerprint (OB-G:119)
Conflict: none on the core. SS Automation glosses skills as "WHAT tools available" (SS `kernel/aspects.yaml`:8), mixing method and tool.
Resolution: one concept. A principle-absorbing skill is a skill with a recorded link to the principle it instantiates and the check that proves it. A meta-skill is a skill whose product is another skill with its fixture and check. Neither is a separate kind.
Identity and relations: a Skill INSTANTIATES zero or more Principles; a Loadout INCLUDES many Skills.
Invariants: a skill grants no authority, permission or independence; a claimed link to a principle counts only with a check seen to fail (REPORT rule R6).
Open question for the owner: none

#### ADMISSION  (family: actors; replaces "capability" in the sense "shown able")
Definition: A dated record that an actor, at a stated fingerprint, passed the stated test for a part or station. "Admitted" is computed: the newest result for the current fingerprint is a pass.
Kind (D1): record (each trial), projection (admitted now)      Stored or derived: trials stored, status derived
Maintained or achieved (D4), evidence or declaration (D5): by evidence, from an instrument seen to fail; never self-declared
In Karant: "Two units are **interchangeable at a station** when they pass the same admission criteria at comparable cost" (K:733-735); Seatworthiness — "a pass means 'no test we ran distinguishes them,' dated to the battery version — never identity" (K:3692-3695)
In SS Automation: `capabilities:` labels, self-declared (SS `agents/registry.yaml`:19-24)
In Org Brain: Calibrated grader — "A **grader** whose newest calibration, for its current version, passed." (OB-G:119)
Conflict: "capability" has six other meanings in the owner's projects (section 2).
Resolution: the owner's phrase "admission criteria" gives the word. Calibration is admission to the judge part and keeps its name for graders. Self-declared labels are retired.
Identity and relations: an Admission IS OF one Actor at one fingerprint, FOR one Part or Station, BY one test version.
Invariants: a changed fingerprint voids it; the tester is not the tested; only an admitted actor takes the judge part.
Open question for the owner: "admission", or "capability" with a qualifier? I lean admission.

#### REACH  (family: actors; replaces "tool set")
Definition: What a body is equipped to consult and to do for the work in hand: tools, sources and mounted credentials, written down before the work starts.
Kind (D1): record      Stored or derived: computed per unit of work, then stored
In Karant: Reach — "What is within a body's grasp — the sources it may consult and the acts it may perform — **declared in advance rather than discovered by trying**." (K:3391-3393); "a seat's key set, which is reach expressed as credentials" (K:3409-3410)
In SS Automation: absent      In Org Brain: absent
Elsewhere: mcp-roles calls a set of MCP servers a "role", and warns: "A token or login may therefore be available across roles that use the same provider." (`SECURITY.md`:5)
Conflict: none; a tool set is the tools part of reach.
Resolution: Karant's word.
Identity and relations: a Loadout HAS exactly one Reach.
Invariants: reach is "can", never "may": hiding a tool neither authorises nor forbids; an act that used a source outside the declared reach is a recorded miss.
Open question for the owner: none

#### LOADOUT  (family: actors)
Definition: The bundle a body is equipped with for one unit of work: reach, selected context, skills, stance and aspects, engine and harness, and limits on spend, time and attempts. Computed from the kind of work and the part; never part of the identity.
Kind (D1): projection, then a record of what was computed      Stored or derived: derived by a rule table; its fingerprint is stored
In Karant: no word for the whole. Its parts: Reach; Working set (K:3425); "CONFIGURATION = engine x harness x channel, the three axes of a seat's setup" (K:2578-2579); "capability bound (**Working set**, **Reach**, clearance, spend)" (K:1163-1164)
In SS Automation: "Frame detected → Aspects with matching frame activated → Tuple slots populated" (SS `kernel/aspects.yaml`:21)
In Org Brain: absent for platform agents; the grader fingerprint is the precedent (OB-G:119)
Conflict: the owner's phrase "capability profile" cannot be used; "profile" is taken (section 2).
Resolution: "loadout" (W6's word) for the whole, since no owner word names it. Its slots take the owner's words: Reach, Working set, Configuration, Spend cap.
Identity and relations: identified by its fingerprint. A Loadout IS COMPUTED FOR one (Assignment to a Part, Body). An Acted-for record CARRIES one loadout fingerprint.
Invariants: (1) narrowing only: an act allowed under a loadout is also allowed to the same identity without it; (2) no authority record cites a loadout; (3) the actor never computes its own and may only ask for a narrower one; (4) the fingerprint is recorded before the first act; (5) a sub-agent's is within its parent's.
Open question for the owner: none

#### TRACK RECORD  (family: actors)
Definition: What an identity has verifiably done: accepted and refused work, admissions, incidents. Computed from records others wrote.
Kind (D1): projection      Stored or derived: derived
Maintained or achieved (D4), evidence or declaration (D5): by evidence
In Karant: absent      In SS Automation: absent
In Org Brain: Agent profile — "A **platform agent**'s own lasting record of how it works with the owner, the approaches that worked, its lessons and its track record." (OB-G:24)
Conflict: the profile mixes a self-written note (a claim) with a track record (evidence).
Resolution: split. "Agent profile" keeps its name for the self-written handover note. The track record is computed.
Identity and relations: a Track record IS OF one Identity.
Invariants: no row of it is authored by its subject.
Open question for the owner: none

#### PERMISSION  (family: actors; with clearance)
Definition: What a system lets a credential do, whoever holds it and whatever the reason. The "can" side.
Kind (D1): projection      Stored or derived: policies stored, answer derived by the system holding the data
In Karant: "Permission lives in RLS." (K-0003:7); "permission (that is the RLS layer, and it is about access, not judgement)" (K:4150-4151); clearance, "DATA clearance only" (K-0003:61)
In SS Automation: absent
In Org Brain: "acts with its person's own permissions and no more" (OB-G:54); but also "permission (the catalogue's word for an action)" (OB-G:95), where `PERMISSIONS[action]` lists the roles that may take it (`lib/permissions.mjs`:35-44)
Conflict: same word: "can" in Karant, "may" in Org Brain's catalogue.
Resolution: Karant's meaning. Org Brain's catalogue becomes the "action catalogue". Karant's ladder is "clearance", one kind of permission.
Identity and relations: a Permission IS CHECKED AGAINST a Key or a database login.
Invariants: every "may" is backed by a "can" at least as narrow: no credential can do what its holder may not.
Open question for the owner: none

#### KEY  (family: actors; Org Brain's account key, with scope)
Definition: A secret that proves to Org Brain which identity is calling and for whom. Its scope is the set of actions, subjects and limits it can be used for.
Kind (D1): record      Stored or derived: stored as a hash, with expiry and revocation
In Karant: "a login, a signed initData" (K:3301-3302); "MCP connection expiry (0054) as a license" (K:479-480)
In SS Automation: absent
In Org Brain: Account key — "A secret a person mints on their own account page for a tool that acts for them … named for the platform agent that uses it, acts with its person's own permissions and no more" (OB-G:54); `account_keys (user_id, name, key_hash, expires_at, revoked_at)`, no scope (PS:2148-2155)
Conflict: none on the word. The defect is in the thing: one key ties two identities (the person by id, the platform agent by a text name) and reaches as far as the person does.
Resolution: kept. A key is a binding of its holder, issued by its sponsor, capped by a licence.
Identity and relations: a Key AUTHENTICATES one holder Identity; IS ISSUED BY one Person; IS CAPPED BY one Licence.
Invariants: its scope is within its licence's; with no licence in force it does nothing; expiry is required; only the hash is stored.
Open question for the owner: none

#### AUTHORITY  (family: actors; with authority record)
Definition: What an identity may decide or do, for whom and on what. The "may" side. Held as authority records; never a stored property of the identity.
Kind (D1): projection (the answer), record (each authority record)      Stored or derived: records append-only, answer derived
Maintained or achieved (D4), evidence or declaration (D5): by declaration of someone holding the power to give it
In Karant: Authority — "Who or what may decide and act." (K:4145-4146)
In SS Automation: absent
In Org Brain: Authority record — "A record that gives someone authority: a person's membership of an organisation, their role or job role, what a job role is eligible for, being named to approve a step of a project, or a **delegate agent** and the grant it acts under." (OB-G:94); `authority_records` (PS:1426-1441)
Conflict: none.
Resolution: "authority" for the concept; Org Brain's "authority record" for the stored genus, whose kinds are membership, role assignment, naming for a step, and licence.
Identity and relations: an Authority record GIVES authority to one Identity, IN one Organisation or platform-wide, FROM a grantor or the founding charter.
Invariants: every allowed act names the authority record that allowed it (`via`); every chain ends at a founding charter; before the history began the answer is unknown.
Open question for the owner: none

#### LICENCE  (family: actors; merges Org Brain's grant; with delegation, the act that creates it)
Definition: The authority record by which a holder of authority gives part of it to another identity: a scope, a grantor, an expiry and the power to revoke. Giving it is a delegation.
Kind (D1): record; the delegation is a happening      Stored or derived: stored; "in force" derived
Maintained or achieved (D4), evidence or declaration (D5): by declaration of a grantor who holds the authority and may delegate it
In Karant: "**licenses** (scoped, expiring, revocable capability grants)" (K:468-469); "Threshold Delegation (the actor decides below a stated bound)" (K:4155-4156)
In SS Automation: absent
In Org Brain: `agent_grants (grantor_user_id, project_id, phases, actions, expires_at, revoked_at)` (PS:708-722); "a delegate agent never exceeds that person's authority, and each use is checked against the person's own right at that moment" (AUTH:22-24)
Conflict: different words, same meaning.
Resolution: "licence" for the thing held. "Grant" stays as the verb and the change kind (`granted`, `withdrawn`).
Identity and relations: a Licence IS HELD BY one Identity; IS GIVEN BY one grantor; COVERS one scope; BELONGS TO one Organisation. A Delegation CREATES one Licence.
Invariants: the scope is within the grantor's own authority at every use, not only at issue; expiry is required; only actions marked delegable; no sub-delegation unless the licence says so; accountability does not move with it.
Open question for the owner: "licence" or "grant" as the one noun? I lean licence.

#### AUTHORIZER  (family: actors)
Definition: The one computation that answers, at the moment of an act, whether this identity may take this action on this subject, and names the authority record that says so.
Kind (D1): projection      Stored or derived: derived at use
In Karant: Authorizer — "effective capability is **computed at the point of use** as (the identity's attributes) ∩ (the environment's policies) — and **never stored on the principal** … Layers compose restrictively (AND, never OR)" (K:449-456)
In SS Automation: absent
In Org Brain: "mayDecide is the only place that decides whether someone may take an action" (AUTH:2-3)
Conflict: none on meaning. Karant's "effective capability" means authority.
Resolution: Karant's word, ruled canonical by the owner; `mayDecide` is its realisation. Say "effective authority".
Identity and relations: the Authorizer READS Authority records, pauses and the loadout bound; its answer is written into the Acted-for record.
Invariants: one authorizer; no stored list of what an identity may do; the same records as of the same time give the same answer.
Open question for the owner: none

#### ACTED-FOR RECORD  (family: actors; "a recorded hand")
Definition: The record of one attempt at a controlled action: which identity acted, in which body, for which sponsor, on what basis, with what outcome. Allowed or refused, written once.
Kind (D1): record      Stored or derived: stored, append-only, written by the platform and never by the actor
In Karant: nearest is a role, not a record: Amanuensis — "The hand that executes an outward act … in a principal's name, after the principal's ruling, under credentials that are not its own authority." (K:485-488)
In SS Automation: absent
In Org Brain: Acted-for record (OB-G:79); `acted_for_records`, `authority in ('own_right', 'grant', 'none')` (PS:1046-1064)
Conflict: none on the word. A platform agent's command is written as `authority: "own_right"` (CMD:171): the record says the person acted when a platform agent did.
Resolution: Org Brain's word. Three bases: own right (actor is the sponsor); by hand (Karant's amanuensis; cites the sponsor's ruling); under licence (cites it).
Identity and relations: an Acted-for record NAMES one actor Identity, one Body, one Sponsor, one basis and one loadout fingerprint.
Invariants: "own right" only when actor and sponsor are the same identity; "by hand" needs a reference to a ruling made on a channel the actor does not hold; "under licence" needs a licence in force.
Open question for the owner: none

#### SOVEREIGN  (family: actors; Org Brain's "the owner")
Definition: The person or persons whose founding charter is the root of all authority in an organisation. They charter and revoke; their authority derives from no other record.
Kind (D1): record, named in the founding charter      Stored or derived: stored
Maintained or achieved (D4), evidence or declaration (D5): by declaration; the founding record
In Karant: "Under one sovereign: Anak charters and revokes." (K:472-473); "**one sovereign** — no separation of powers and no rights against the sovereign" (K:476-477)
In SS Automation: absent
In Org Brain: "the owner", undefined; `OWNER_SLACK_ID`, a constant (AUTH:51); role `platform_owner` (`lib/permissions.mjs`:23)
Conflict: "owner" means the sovereign, a role, the possessor of a key, and a rung of Karant's ladder (K-0003:41).
Resolution: "sovereign" for the root. "Platform owner" stays a role. For possession say "holder"; for outcomes, "accountable person".
Identity and relations: a founding Charter NAMES one or more sovereign Persons and the rule by which they decide.
Invariants: the sovereign is data, not a constant; no authority chain has another root.
Open question for the owner: none

#### SPONSOR  (family: actors; merges Org Brain's "person of record")
Definition: The one person on whose authority an act by a non-person actor travels, named on its record.
Kind (D1): record, a field of each act      Stored or derived: stored
In Karant: Sponsor — "The human whose confirm a write travels under; every write has exactly one." (K:1268-1269)
In SS Automation: absent
In Org Brain: "for whom (the person of record)" (OB-G:79); `acted_for_records.for_user_id` (PS:1061)
Conflict: different words. Karant's implies a confirm for each write; Org Brain's does not.
Resolution: Karant's word. Whether each act needs the sponsor's confirm is a separate fact, set by the authority pattern.
Identity and relations: every act by a non-person actor HAS exactly one Sponsor, who IS a Person and a member of the organisation the act lands in.
Invariants: a sponsor is taken from a key or a recorded ruling, never inferred from a body or a name.
Open question for the owner: none

#### ACCOUNTABILITY  (family: actors; with liability)
Definition: Who answers for an outcome, at three levels kept apart. An identity is answerable: its acts and claims are attributed to it and can cost it its licences. A person is accountable: named on the charter, they answer to others. Liability is the bound on what can go wrong and what follows.
Kind (D1): record, as fields of the charter and of each act      Stored or derived: stored
In Karant: "bearing **liability** (blast radius traced to the charter)" (K:469-470); "Accountable — answers for the outcome; exactly one, or none" (K-dsl:117); an AI actor "performs work, it judges, it can be accountable" (K-dsl:109-110)
In SS Automation: absent
In Org Brain: "responsibility (the person who answers for it, and who produced the work it is about)" (OB-G:74)
Conflict: Karant's DSL lets an AI actor be accountable; Org Brain names a person.
Resolution: both, at different levels. Liability is three charter fields: accountable person, bound on effect, revocation trigger.
Identity and relations: a Charter NAMES one accountable Person. An act IS ATTRIBUTED TO one Identity.
Invariants: accountability does not move with delegation; a commitment is owed by an identity, never by a body, an engine or a vacant role.
Open question for the owner: when a second person can sponsor a platform agent, is the accountable person the sponsor of the act or the person on the charter? I lean charter.

#### SPEND CAP  (family: actors; "budget" as a bound on an actor)
Definition: The most that paid work may cost within a stated scope and period. The scope may be the platform, an organisation, an identity or one unit of work.
Kind (D1): record (the cap), projection (spent so far)      Stored or derived: cap stored, spend derived from reservations
In Karant: "spend" as one capability bound (K:1164)
In SS Automation: absent
In Org Brain: Spend cap — "The most karant.ai's paid model calls may cost together in one calendar month (UTC)"; "_Avoid_: budget (alone), spend limit" (OB-G:198-199)
Elsewhere: Paperclip caps per company, per worker and per project; the hard limit pauses the scope and only a person lifts it.
Conflict: none; Org Brain has one scope only.
Resolution: Org Brain's word, with a scope. An identity's cap is a charter field; a loadout may lower it.
Identity and relations: a Spend cap HAS one scope. A Charter SETS at most one per identity.
Invariants: a narrower scope never exceeds the wider; only a person raises a cap; unknown cost counts against it.
Open question for the owner: none

#### AUTHORITY PATTERN  (family: actors; with trust and earned autonomy)
Definition: The stated arrangement of who decides one kind of decision: a person always, the actor below a bound, the actor with exceptions to a person, the actor inside a written policy, or two parties together. "Earned autonomy" is a change of pattern for one kind of decision.
Kind (D1): record      Stored or derived: stored per kind of decision
Maintained or achieved (D4), evidence or declaration (D5): set by the sovereign's declaration; eligibility for a change computed from evidence
In Karant: Authority pattern — "Five: **Human Gate** … **Threshold Delegation** … **Human-on-Exception** … **Policy-Constrained Autonomy** … **Dual Authorization**"; "start at Human Gate and move only on recorded evidence that the person changed nothing" (K:4153-4161). "Trust grade" is another thing: the grade of a binding (K:3303).
In SS Automation: absent
In Org Brain: "Decided by a person only (a step)" (OB-G:68-69); otherwise absent
Conflict: "trust" would mean two things.
Resolution: Karant's five patterns. "Trust grade" stays with bindings. Trust in an actor is not stored: it is the track record plus the pattern in force.
Identity and relations: a kind of decision HAS one Authority pattern in force.
Invariants: the kind of each decision is fixed by the sovereign, not by the actor; a change of pattern is the sovereign's act on a channel no non-person actor holds; a failed audit returns the pattern to Human Gate (REPORT section 10).
Open question for the owner: none

**Reporting line: not adopted.** Paperclip has one, "Strict tree (`reports_to` nullable root); no multi-manager reporting" (`doc/SPEC-implementation.md`:39), and tells its own workers "A title or reporting line does not grant access or authority." (`skills/paperclip/SKILL.md`:603). Each use of a reporting line already has a sharper record here: who may decide (authority record), who answers (charter), where a stuck item goes (the unit's decider, or the sponsor). A tree would look like authority and carry none.

## 2. Collision list

| Word | Meanings found | Ruling |
|---|---|---|
| Role | (1) position (K:3446); (2) permission set (K:4141); (3) per-act (K:485); (4) unit definition (SS registry:11; agent-kernel `orchestration.ts`:624); (5) Org Brain role and job role; (6) free text on a platform agent's row, also a mailing address (BUS:8); (7) a Postgres login (OB-G:89); (8) mcp-roles: a set of MCP servers | Position. (2) clearance; (3) part; (4) unit definition; (5) both are roles; (6) an assignment to a role; (7) database login; (8) server set |
| Agent | three kinds in Org Brain; a status earned by charter (K:481); an activation pattern (SS) | Never alone. "Agenthood" is the status |
| Identity | who; sameness; name plus role; accounts | Who. "Sameness criterion"; "agent accounts" |
| Profile | a self-written record (OB-G:23); liveness thresholds, `agents.profile` (BUS:456-461); "Cognitive Profile" (agent-kernel `orchestration.ts`:622); the owner's "capability profile" | Only "agent profile" keeps it. Liveness setting; unit definition; loadout |
| Capability | what a company must be able to do (K:4118); a grant (K:468); a tool on a ladder (K:1541); a bound (K:1163); a kind of goal (OB-G:259); self-declared labels (SS) | The first, in the goals family. "Shown able" is admission; the grant is a licence |
| Charter | of a skill, of an actor, of the organisation | One meaning; always "charter of X" |
| Seat, Lane | see the entry above | Capacity; chain |
| Assignment | body plays role (K:3444); which projects you are on (K-0003:26); a bus claim | Identity to role or part, under contract, for a span |
| Tenant | provider namespace of a binding (PS:145) | "Provider tenant"; never an organisation |
| Owner | sovereign; `platform_owner`; holder of a key; ladder rung | Sovereign; a role; holder; a role |
| Permission | can (Karant); may, per action (Org Brain) | Can. Org Brain's is the action catalogue |
| Grant | a noun; a change kind | Verb and change kind; the noun is licence |
| `agents`, `agent_sessions` | each name is two tables with different meanings (BUS:5, 22; PS:688, 495) | Neither name is reused bare |
| Trust | grade of a binding; confidence in an actor | Binding only |
| Scope | level of a role or action; what a licence covers; avoided for reach (K:3397) | What a licence or key covers; the level is one coordinate |
| Judge, reviewer, verifier, grader | one who gives a verdict; one who accepts | Judge gives a verdict; decider accepts; a grader is Org Brain's sub-agent in the judge part; "reviewer" not used |
| Member | of an organisation; of a Slack workspace | Organisation only |

## 3. Relations inside the family

- Actor IS an Identity, or an Intelligent unit running under exactly one Identity.
- Identity HAS many Bindings; a Binding BELONGS TO one Identity; a Key IS a Binding.
- Identity RUNS IN many Bodies over time; a Body RUNS one Identity; at most one live Body per Identity.
- Identity HAS many Memberships; a Membership IS IN one Organisation.
- Organisation HAS one founding Charter, which NAMES one or more sovereign Persons.
- A non-person Identity HAS one Charter per Organisation; a Charter NAMES one accountable Person, one bound on effect, one Spend cap, one revocation trigger.
- Organisation HAS many Roles; a Role IS FILLED THROUGH many Assignments over time.
- Assignment JOINS one Identity to one Role, or to one Part of one Unit of work (work family).
- Unit of work HAS one doer, zero or more judges, deciders per its Acceptance rule (work family); doer ≠ decider and doer ≠ judge.
- Commitment (work family) IS OWED BY one Identity THROUGH one Assignment.
- Admission IS OF one Actor at one fingerprint FOR one Part or Station (workflow family).
- Loadout IS COMPUTED FOR one (Assignment, Body); HAS one Reach; INCLUDES many Skills, many Aspects (reasoning family), at most one Stance.
- Skill INSTANTIATES many Principles (knowledge family).
- Authority record GIVES authority to one Identity in one Organisation; kinds: membership, role assignment, step naming, licence.
- Licence IS HELD BY one Identity, GIVEN BY one grantor, UNDER one Charter; a Key IS CAPPED BY one Licence and ISSUED BY one Person.
- Act (operations family) IS PERFORMED BY one Actor, IN one Body, FOR one Sponsor; it WRITES one Acted-for record, which CITES one basis and one loadout fingerprint.
- Kind of decision (work family) HAS one Authority pattern in force.
- Track record IS DERIVED FROM the Acted-for records, acceptances, Admissions and incidents of one Identity.

## 4. What the family cannot yet express

- **Individuals.** Answered in 5(c). Remaining: a customer run by a phase agent needs someone who owes. Addition: one identity of kind "platform software" per deployment.
- **Time.** An authority record has one time (`at`, PS:1441); the backfill shows the gap between taking effect and being written. Addition: effective-from and recorded-at on authority records and assignments.
- **Absence.** A vacant role, a part nobody took and "no binding found" are different facts. Addition: vacancy shown as a computed value; an unresolved binding is "unknown actor" and refuses, as `mayDecide` already does before its history began (AUTH:144-146).
- **Conflict.** Two authority records can disagree (a licence and a pause; two sovereigns). The only rule today is "global controls only narrow" (AUTH:25). Addition: one stated order: narrowing beats widening, then the later declaration by the higher grantor.
- **Composition.** A team ("Project team", OB-G:172; "Run crew", OB-G:212) and chains of delegation. Addition: a group is a named set of identities that can be consulted or named in an acceptance rule, never an actor; depth of sub-delegation is a number on the licence, zero by default.
- **Causation.** "By hand" must point at the ruling behind the act. Addition: that reference on the acted-for record.
- **Shared bodies.** "five real humans act through one authenticated principal" (K:3311-3312). Addition: the sponsor comes from the binding used for the act, never from the body.
- **Hand-over.** Nothing says where a retired identity's commitments go. Addition: retirement refuses while assignments are open.
- **Plural authority.** See 5(f).

## 5. Disagreements and the six answers

**Disagreements**

1. **With Karant's Assignment as worded, and REPORT section 14.** "This BODY plays this ROLE" was written to make units measurable. For owing, the body is the wrong subject: the same entry says bodies are replaced, and Org Brain already passes unfinished work to a new session of the same name (bus README:65). Assignment answers "individuals" only once the identity replaces the body in the join.
2. **With reader W6.** Three of its words fail the owner's-word test: Capability (use Admission), Tool set (use Reach), Session as a concept (use Body). Stance survives, but not as Aspect. W6 missed four collisions: Karant's second "assignment" (K-0003:26), the bus "profile" (BUS:461), "tenant", and the paired table names. It also treats the judge as the accepter; a verdict and an acceptance are two parts.
3. **With REPORT section 10, "platform agents' roles as charters".** A role is a position several identities fill in turn; a charter founds one identity. The bus columns `role` and `responsibilities` should become two records: a charter and a role assignment.
4. **With the comment "platform agents are not delegate agents" (CMD:76).** True of purpose, false of mechanism: both act for a person. The platform agent's path checks only the person and writes `own_right` (CMD:138, 171), so rule R3's "recorded hand" is not yet true for it. The evidence does not settle whether platform agents should hold licences or act "by hand" with a cited ruling. I lean licences for routine commands and "by hand" for what the sovereign ruled on.
5. **With the Karant Actor entry's note that a role is "a named set of permissions".** Superseded by the owner's later Assignment entry and DSL ruling.

**(a) The owner's rule.** It holds when exactly these are separate records: Identity (who), Charter (what it is for and who answers), Assignment to a Role or Part (what it owes), Body (what runs), Loadout (what it is equipped with for this work) and Authority records (what it may do), with the loadout attached to the pairing of assignment and body, never to the identity. The bus sentence becomes: "Identity is the platform agent's name and bindings. Its role is an assignment it holds for a span. The Claude session and the loadout change without changing who it is or what it answers for."

**(b)** Identity: the owner's. Role: the owner's, as position. Part: W6's, kept. Stance: W6's, kept, distinct from Aspect. Capability: rejected, Admission. Skill: all three projects. Tool set: rejected, Reach. Permission: Karant's meaning. Authority: both projects. Loadout: W6's, kept, with the owner's words for its slots.

**(c)** A commitment is owed by an identity, through an assignment. That identity is answerable. One person, named on the charter, is accountable. The body, the engine and the role owe nothing; they are recorded so a failure can be diagnosed.

**(d) The chain.** Founding charter → for a person: membership, role assignment, step naming → charter of the non-person actor → licence (scope, expiry, revocation) → key, capped by the licence → at use, the authorizer checks that the licence is in force, that the grantor still holds the right, the pauses and stop switch, and the loadout bound → the act → acted-for record with its basis. Every declaration in the chain is a stored record. "In force", "still holds" and effective authority are computed at use. What an identity may do is never stored. Loadout invariant: for every act, allowed with the loadout implies allowed without it, and a loadout is never cited as a basis.

**(e)** One actor id identifies an Identity: person, platform agent, delegate agent, the platform's own code and external systems alike, with a kind. It does not identify bodies, phase agents or sub-agents, which carry a run and a fingerprint and point to the identity they ran under. A key, a GitHub login, a Slack user, an email address and a bus name are bindings of that identity, each with a provider, a provider tenant and a trust grade. The bus name is a declared handle, not the id. Every store holds the id as its "who", never a name or a key string.

**(f)** What assumes one sovereign: the root is a constant (AUTH:51); a charter is granted by "the" sovereign; a key carries one person's whole reach; every platform agent is assumed to belong to the one internal organisation; nothing orders two contradicting declarations. Smallest change: make the sovereign data. Each organisation's founding charter names a set of sovereign persons and their decision rule, in the terms of Karant's Acceptance rule ("Default: unanimous. Silence never counts", K:4070). Every authority record names its organisation, and an identity holds a separate charter and licences in each. Today is the same structure with a set of one.

## 6. Not read

- Karant: CONTEXT.md outside the cited entries (most of its 4,298 lines); `routes.md`, `routing-tables.md`, ADR-0003, `record_bodies`, migration 0054; skill bodies; `lane.mjs` beyond lines 5-20 and 200-222.
- SS Automation: `AGENT-KERNEL.md` beyond lines 705-735; `frames.yaml`, `principles.yaml`, `schema.yaml`; `aspects.yaml` after line 40; `registry.yaml` after line 70; every skill body.
- agent-kernel-mcp: only `src/tools/orchestration.ts` lines 612-630.
- Org Brain: `scripts/agentctl.mjs` and `scripts/agent-identity.mjs` (by search only), `lib/authorize.mjs`, `lib/acted-for.mjs`, `lib/control-records.mjs`, `lib/delegation-controls.mjs`, `lib/job-roles.mjs`, `docs/agent-delegation.md`, `docs/agent-identity/README.md`, the decision records, `experiments/schema.sql`, `knowledge/`, AUTH after line 260. No database was queried, so the live roster of platform agents was not seen.
- Reader notes: W6 in full; R3, R4, R5, R6, R8, C3, W3 and W9 by search for my terms. REPORT.md sections 4, 5, 6, 8, 10, 11 and 14 only.
- mcp-roles and Paperclip: one or two lines each, to verify quotes carried from W6 and W3.
