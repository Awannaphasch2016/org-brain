# E1 — Critique of the Stage B vocabulary consolidation (semantics)

Independent critic. **M** = `STAGE-B-merge.md`; **B1 to B4** = the builder files; **K** = Karant `CONTEXT.md`; **GL** = Org Brain `GLOSSARY.md`; **SD** = `STAGE-D-goal.md`; **PS** = `lib/platform-schema.mjs`. I opened every line cited.

## 1. Verdict

1. The consolidation is honest about its sources: of about seventy quoted definitions I opened in the three projects, none was misquoted or out of context, and one claim of absence was false (Stance).
2. It is not yet a base for a schema: the central rule is worded so that a doer can accept its own work, the act of acceptance has no definition, and "judge is not doer, by identity" cannot be passed by the graded steps the goal measures.
3. The owner's instruction was over-corrected: I count 33 Org Brain words renamed, narrowed, split or retired, seven for no gain, while new words (loadout, part, stance, take) displace words the owner already had.
4. The vocabulary covers the platform's own work well and the product hardly at all, although the goal is "The SRS step of the ISO workflow reliably meets the gold standard".
5. The first critic's main objections were repaired in the builder files; two return in a new form (S2, S9) and one repair was lost in the merge (S10).

## 2. Fatal problems (fix before the schema is built)

**F1. The central rule lets a doer accept its own work.**
M:12: "A **hand-back** ends a take and never closes the unit; only an **acceptance** by someone who holds no take on it makes the unit met." B1:19, SD:14 and SD:44 say the same. The hand-back has just ended the take, so when the acceptance is written nobody holds one, the doer included. B1:185 has the right form ("the taker is not the accepter"), but the merge and the goal do not carry it.
*Fix:* "by an identity that has never held a take on this unit". Add "hand back, then accept" as a planted case in K1.

**F2. "Judge is not doer, by identity" cannot be passed by the product's graded steps.**
M:26: "the constraint 'doer is not decider, by identity' needs only the columns". B2:87: "a parent and its sub-agent are one identity, so between them they never satisfy 'the judge is not the doer'". But GL:104 defines a subagent as "A child session that a **phase agent** starts", and GL:109 a grader as "A **subagent**, or the scoring step it runs". M:69 recommends no identity for phase agents ("A fingerprint is enough"); B2:453 gives them "one identity of kind 'platform software' per deployment". SD:47 names K4's producer "Phase agent runs" and its judge "Calibrated graders". So the doer and the judge of every SRS run are one identity: the constraint either refuses the goal's main measurement or is switched off for it.
The owner already has the concept that solves this, and it was dropped: K:2328-2333, Independence (of verification): "Never binary: declared PER AXIS (compute · state · operation · authorship · incentive)". Its founding case, K:2344: "the graders were written by the graded party, stated as the remaining taint".
*Fix:* adopt Independence as an entry and record on each verdict which axes hold. For identities, R1 is the authorship axis. For units with no identity, require a different fingerprint, a calibration in force, and a statement of the axes that fail.

**F3. Acceptance, the act the goal turns on, has no definition.**
No builder wrote an entry. B1:311 sends it to a "judging family"; B3:254 says "The decider's case is the acceptance family's to define"; B4:380 says "Not this family's". Neither family exists. Nothing states what an acceptance is on (a hand-back, a unit), under which criterion revision, how several deciders combine (K:4070 "Default: unanimous"), or whether it is a decision: GL:264 lists "whether a step's work is accepted (acceptance)" as a kind of decision, and B4:200 silently replaces that kind with "gate".
Refusal is worse. M:44 and M:46 list it twice. B3:255-256 defines it as "OF one attempted Execution" that "changes no state"; Karant's refusal of work moves the unit (K:4074-4076: "disbelieved evidence returns to drafting, wrong criteria void the agreement, and no-longer-wanted drops the unit").
*Fix:* one entry each for acceptance, refusal of work and acceptance rule; call the platform's "no" a "refused command".

**F4. The product has no vocabulary, and the goal is about the product.**
SD:16: "at least 8 of 10 runs pass both layers within 3 loops, at the cheapest configuration that does". Workflow, step, gold standard, layer, loop inside a run and configuration have no entry. Across M and B1 to B4, "calibration set", "gold", "error type", "Grounded case" and "Control record" occur 0 times; so does "Evaluate", the owner's definition of 20 Dec 2026 (GL:143-144). Four relations point at families nobody wrote: B2:442 "(workflow family)", B2:443 "(reasoning family)", B1:311 "(judging family)", B3:254 "acceptance family". M:28 "A run is by one body" contradicts GL:213, Run crew: "The **phase agent** leading a run together with the **subagents** it has started".
*Fix:* a fifth family before the schema (section 8), mostly from words the owner already has.

## 3. Serious problems

**S1. Observation is not "one row type".** M:29: "Same definition in both; one row type." B3:73: "a look with no difference writes no observation". B4:36-45 means any instrument's reading, including a check that found nothing. M:31 defines absent as "a look with a declared reach finished and found nothing": the record that would prove it is the one B3 forbids. *Fix:* every look leaves a row; "no difference" is a value.

**S2. "The basis is written by the platform, never by the author" holds only in a weaker form.** (a) Actor and instrument overlap: B2:16 counts "the platform's own code" and "a sub-agent" as actors; B4:154 counts a "GRADER (a model or person judging against a scoring sheet)" as an instrument. (b) M:8 makes an observation a kind of statement, "a record that a named actor said something", so the instrument becomes an author; C1 F1 said "Observed is not an act type". (c) The platform can tell only whether the writing credential is an instrument's; "assumed" is known only to the author, and B4:57 already carries it as mode `supposed`. (d) B4:420 lets "Any actor, the author included" cite evidence, so a platform agent can pick which run of a check it cites. *Fix:* two platform-set values (written by an instrument's credential, or not); instruments hold credentials no doer's body can read (B2:186 says this for deciders only); every instrument run is stored, cited or not; observation is its own record type.

**S3. X5 and X6 were ruled without their consequences.** B2:179 has Part "record, as an assignment ... stored"; M:26 says "No table"; M:27 says "A take is not also an assignment row". Left dangling: B2:174 "every open commitment points to an assignment in force"; B2:253, a loadout "IS COMPUTED FOR one (Assignment to a Part, Body)"; a judge has no record until its verdict exists; "consulted" has no home in M:26. The fingerprint is undefined too: B2:246 puts "selected context" in the loadout, so it differs for every unit, yet B2:230 says "a changed fingerprint voids" an admission, and M:30 speaks of an identity's "current fingerprint" although B2:49 says the identity "carries no role, body, engine, loadout or key". *Fix:* two fingerprints (the unit definition's, stable, on which calibration rests; the loadout's, per unit, for audit) and one stated home for each of the five parts.

**S4. Words called the owner's that are not; owner's words overlooked.**
- M:25: "Requester, doer, judge, decider, consulted (the owner's words)". "Requester" and "doer" occur in neither glossary. Karant's DSL says RACI was "taken with its own definitions rather than re-cut" (`src/lib/dsl/core.ts`:114-115). "Judge" is on two Org Brain Avoid lists (GL:110, GL:140).
- B2:199, Stance: "In Karant: absent". False. K:3188, Stance: "Whether a piece of writing disposes its reader to *read* it or to *act* on it". The word now has three meanings: Karant's, B2's way of thinking, and M:9 "linked, with a stance".
- B2:252: "'loadout' (W6's word) for the whole, since no owner word names it". GL:144: "a setting (a model, a prompt, a tool, a harness or a limit)". K:2578: "CONFIGURATION = engine x harness x channel". SD:16 itself says "configuration".
- The brief (line 52) says "institutional roles, task roles, cognitive roles"; the merge returns role, part, stance.
- B4:29, Note: "No clash". GL:170: "'Team' and 'notes' each meant two things"; GL:219 puts "notes (alone)" under Avoid.
- Take: both projects say claim (`claim_work`; Karant's `toc claim`), and B1:364 concedes "every existing command says claim". With assertions now "statements" (M:8) and claimant now requester, "claim" is free for taking work.

Justified inventions: statement, unit of work, context receipt, signal rule.

**S5. Enforcement grade: a third set, on a false reason.** M:32 keeps "checked" in two grade sets because "Both come from the owner's sources; renaming either loses a recovered word." The enforcement word is B4's coinage for Karant's "evidential" (B4:134); the evidence grades are Infinitary's, which B4:146 files under "Elsewhere". The owner has two sets already (K:2068-2072; GL:291). The merge adds a third, leaves Org Brain's "tested" unmapped (B4:134), and places "gradient" below evidential against K:2097: "it is the rung between structural and evidential, and most of what gets built here lands on it". *Fix:* keep Karant's four words and add one fact per rule: proven by a failing run, yes or no.

**S6. One word, several meanings, left standing.**

| Word | Meanings |
|---|---|
| admission, admit | Karant's criteria for a change (K:648); an actor's passed test (M:30); letting work in (M:68 "admit small work"), against B1:288 "Not for letting work in" |
| disposition | intake's outcome (M:44); a finding's state (PS:1939, B4:76). Karant's intake Verdict got two successors: "disposition" (B1:246) and "intake class" (B4:372) |
| verified | a statement's rung (B4:421); a key result's state (B1:77), which B4:371 says should read "accepted" |
| decision | every unit's outcome (M:11 "one decision out"); a kind of unit that is owed (B1:18); a record of a choice (M:10) |
| sponsor | B2:364 "IS a Person"; B1:246 "or their licensed delegate". Karant's is "The human whose confirm a write travels under" (K:1269); B2:363 removes the confirm, leaving GL:79's "person of record" |
| holder, commitment | "holder" of a goal, a take, a key, a licence; "Commitment (work family)" at B2:441. Neither has an entry |
| gap, finding | a failed run is "a gap" at SD:25 and "a finding" at SD:30; no rule says which |
| invariant | a watched condition with readings (B1:101); also the heading "Invariants:" for rules that cannot be breached. Head those "Constraints" |

**S7. Stored and derived are confused.** M:11 "Its stored lifecycle is open, met, dropped" against M:49 "Projections (computed, never stored as truth) ... state of any object". B3:243 "the guard is checked against stored state" against B3:287 "a state may be cached". B1:177 calls "live" derived, yet B1:185 "at most one live take per unit" must be a constraint, and a lease lapsing by the clock cannot sit inside one. M:46 lists "execution" as a record; B3:261 gives it no row of its own. *Fix:* "stored, and equal to the fold of its events because both are written in one transaction"; separate an open take (stored: no end row) from a live one (derived).

**S8. Hand-off.** Karant's handoff is the context one workflow passes to the next (K:802; K:741 "what context the unit consumes and emits"): what the SRS step gives the next step. B1:214 re-means it as moving a take. M:33 calls session succession the same act with "one record shape", though B1:221 says a hand-off is "ABOUT one Take" and the bus hands over a platform agent's whole session (`schema.sql`:261). The product's hand-off is left without a word.

**S9. D1 has no place for things.** B2:29, Person: "A human being ... Kind (D1): record". B2:67, Body: "happening (the running) and its record". B4:300, Knowledge custodian: "record (a role)", against M:14 "Role means position only". This is C1 F8 again. Of ten entries I tested against D1 to D6, five were clean (occurrence, intake, achievement and banked, reaction, authority record) and five not (person, body, part, capability, state). *Fix:* a fourth answer, "a thing, with a registry row", and an identity criterion for each.

**S10. Loops fell out of the merge.** B3:311-348 defines standing loop, bounded loop and target, repairing C1 F5. M:46 lists none, though SD:63 names "standing loop" as a foundation. Criterion, key result, target and B4:388's "Obligation condition" are four names for one genus, and no entry says so.

**S11. A verdict can be re-rolled.** B4:189: "the latest valid verdict holds". No record names the version of the thing judged, so a model grader run again on the same output may pass it. K4 needs every verdict kept and counted against a version of the output.

**S12. Counts and dropped questions.** M:3 says "about 45 records and 15 projections"; M:44-47 name 63 record types and M:49 names 19 projections. The builders asked 23 open questions; nine have no ruling and no place in O1 to O14 (B1:73, 149, 261; B2:194, 378; B3:231, 244, 348; B4:85).

**C1's objections.** Repaired: three axes, two routes and a founding charter, the amanuensis (B2:338), can and may, individuals. Repeated: F8 (S9), F1 in part (S2), F11's flattering count (S12). Repaired, then lost: F5 (S10). Time, conflict, composition and causation remain "additions" in the builder files, not rulings.

## 4. Minor problems

- Banked: Karant's delivery is to "its audience" (K:282); M:13 makes it "the holder's recorded declaration". Say who the audience of the SRS goal is.
- SS Automation collisions not listed: Checkpoint (`glossary.yaml`:881) against the bus word B1:195 adopts; Gradient (`glossary.yaml`:466) against Karant's grade.

**Suspected, and not problems.** X3, obligation as a kind and not the genus: B1:337's argument holds. ABSENT reversing K:651: ruled openly at B4:333-334. X14, the purge: verified at `schema.sql`:246.

## 5. Karant and SS Automation terms dropped without a ruling

Karant, most important first:
- **Independence (of verification)** K:2328.
- Answer key K:1475; Canary and Refuse-canary K:1467-1473 (quoted, no entry).
- Resource algebra K:2494; Engine swap K:2552; Harness swap and Configuration K:2572-2578.
- Workflow K:4202; Station K:4216; Decision point K:4226; Gate K:4256; Stop, three senses (K:922, K:4093, K:4269).
- Acceptance rule K:4067 (used, never an entry).
- Constraint K:205; Leverage K:143; Preemption K:217.
- Inner and outer loop K:1725; Double-loop learning K:1741.
- Correction · corrective · preventive K:3877; Read-across K:3856.
- Promulgation K:2929 and Inert knowledge K:3167: the owner's account of M:55's limit "whether a record given in context was actually read".
- Stance K:3188; Capability, the business sense, K:4118 (B2:416 sends it to a "goals family" with no such entry).

SS Automation: Thinking Tuple and its slots; Progressive Evidence (`glossary.yaml`:412), displaced by Infinitary's three grades; Convergence; Gradient; Checkpoint; Frame; Sameness; and six of the eleven kernel primitives (Entity, Property, Relation, Process, Function, Modality).

Org Brain entries with no ruling: Evaluate GL:143; Grounded case GL:128; Known verdict GL:133; Rater GL:138; Invalid experiment GL:148; Control record GL:73; Knowledge record GL:275; Run crew GL:212.

## 6. Renames of Org Brain terms: keep or revert

Rough cost, by search of the main source folders: "discharg" 123 lines in 16 files; "work_item" 125 in 10; "agent_grants" or "grantor" 89 in 15; a grade word in the front matter of 36 files.

1. work item → notification and take: **keep**.
2. claim (taking work) → take: **revert** (S4).
3. discharged → met: **keep**.
4. waived → dropped: **keep**.
5. expired → overdue, derived: **keep** (PS:1163).
6. claimant → requester: **keep**.
7. discharger → doer: **keep**.
8. queue, stored → derived: **keep**; K:141 lists it under Avoid.
9. goal Evidence → key result: **keep**; ask, since GL:260 bans "OKR".
10. session → body: **keep**.
11. Agent identity → agent accounts: **keep**; tables stay.
12. grant (noun) → licence: **revert**; it is in tables and GL:49.
13. person of record → sponsor: **revert** (S6).
14. the owner → sovereign: **keep** for the root; ask.
15. Command narrowed, operation allowed: **keep**.
16. permission catalogue → action catalogue: **keep**.
17. users → person: **keep**.
18. tested, coded, prompted, debt → new words: **revert** (S5).
19. pending (queued) → queued: **keep**.
20. `agentctl watch` renamed: **keep**.
21. bus handoff → session handover: **keep**.
22. `events` → event, message, notification: **keep**.
23. Lesson → a kind of compiled entry: **keep**.
24. Decision record → a kind of decision: **revert**; GL:281 "It is not a **decision** on the Decisions page".
25. "verified" → "accepted" (B4:371; B1:77 disagrees): **rule first**.
26. Subagent → sub-agent: **revert** the spelling.
27. bus step → checkpoint: **keep**.
28. done → not a state: **keep**.
29. Calibrate → a case of admission: **revert** (GL:113, GL:143).
30. Four small ones (tenant, `occurrence`, bus `profile`, finding kind `decision`): **keep**.

## 7. Deletions proposed

Twenty entries the schema loses nothing without: Reaction; Qualification; Validation; Idempotency; Transition; Target; Cadence and tick; Phase coupling and Baseline (fields of a watch); Identity resolution; Stance; the Seat, Station, Lane, Stream block; Accountability (three charter fields); Authorizer (keep "effective authority"); Knowledge custodian; Memory; Promotion; Provenance; Rendered view; Oracle (a fifth name, after check, judge, decider and instrument, for one slot on a criterion).

Present mainly for completeness: Validation, Qualification, Idempotency, Reaction, Track record, Knowledge custodian, Handoff record.

## 8. Missing concepts the goal needs

- Acceptance, refusal of work, acceptance rule (F3); Independence (F2).
- Workflow, step, gate, project: GL uses "step" and "gate" throughout with no entry.
- Artifact, with versions: the SRS document, and what a verdict is on.
- Round: one pass of a bounded loop inside a run ("within 3 loops").
- Setting or configuration, with a stable fingerprint (GL:144; K:2578).
- Evaluate beside calibrate. GL:144: "A **phase agent** or **platform agent** is evaluated, never calibrated". M:30 and SD:28 blur both into "admission".
- Calibration set, known verdict, grounded case, rater (GL:128-140); answer key (K:1475); gold reference.
- Experiment, arm, invalid experiment (GL:148): needed to say that a fix "applied one at a time" worked.
- Error type: a closed list of failure types; K:3877 names the depth of each fix.
- Measure, threshold, sample: K2 to K4 are rates over a sample.
- Cost of a run: GL:202, GL:207. K:2505 "each task-class runs at the cheapest venue whose certificate holds" is SD:16's "cheapest configuration" already named.

**The known limits (M:55).** None is fatal alone. Plural authority, composition and conflicting pushes are tolerable with one sovereign. Causation is tolerable only if Experiment is adopted, because K5 claims a change produced an effect. Partial achievement is tolerable only if a key result carries a measure and a threshold. The fatal gaps are the ones the list omits: F1 to F4.

## 9. On the owner's questions

- **Real and well posed:** O5, O7, O8, O14.
- **Real, badly posed:**
  - O1 is three decisions in one yes: the node, obligation as a kind, the word "take". I recommend yes, yes, and keep "claim".
  - O2 lacks a third option: retire "oracle" in both senses.
  - O3 offers two words that are not the owner's for this. His are calibrate, for judges, and evaluate, for a doer's setting.
  - O4: I recommend "grant".
  - O6: Karant settled the stored half at K:158. The open half is which computed order.
  - O9: the recommendation is wrong until F2 is fixed.
  - O10 hides that it discards the owner's "gradient" rung. I recommend Karant's four words plus a "proven" fact.
- **Not real decisions:** O11 (follows from M:10 "adopted, from any rung"); O12 (one person exists); O13 (forced once state is derived from events).
- **Missing:**
  1. Independence: by identity only, or per axis.
  2. Migration policy: glossary-only renames, or do tables move? Karant's precedent, K:4223: "One concept, two words; the column name is `0001`-era and does not move."
  3. Retiring words the owner uses: task, signal (a link in his brief, line 70), "the owner", capability profile.
  4. Goal: lift GL:260's ban, rename goal evidence, require a date.
  5. Is an acceptance a decision?
  6. Sponsor, or person of record?
  7. The nine dropped builder questions, at least B3:231 (is an Ask a request or an obligation).

## 10. What I did not read

- **Karant:** `CONTEXT.md` at about seventy entries in full, the other headwords by first lines or name only; `core.ts` lines 109-166 in part; `toc.mjs` lines 1-12. No skills or migrations.
- **SS Automation:** the term list of `glossary.yaml` and five entries; `schema.yaml` lines 2896-2908. Nothing else.
- **Org Brain:** `GLOSSARY.md` whole, long entries cut at about 550 characters; fourteen cited lines of code and schema. No code run, no database.
- **Foundation files:** M, B1 to B4, C1, SD, `OWNER-INPUTS.md`, `BRIEF-2` and `STAGE-B-brief.md` whole; `REPORT.md` lines 152-208. Not opened: C2, C3, R1 to R9, W1 to W9, the stage summaries, `HANDOFF.md`, `BRIEF-1`, the earlier plans.
- **The outside systems** (Infinitary, Paperclip, Triagepipeline, Windmill, Fortémi, mcp-roles, LLM Wiki, Grokbot's Notion): not opened; quotations from them are unchecked.
- **Conversations with the owner:** not available; "not the owner's word" means "in neither glossary nor the brief".
