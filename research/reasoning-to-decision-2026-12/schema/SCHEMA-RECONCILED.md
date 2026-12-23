# The agreed schema, reconciled with "a small gate is an obligation with a judgment"

## What changes and what does not

1. **Changes: one deferred table gets a reason to exist.** The agreed design left out a general table of verdicts. The new basis needs one, because an obligation cannot record an answer of "fail". It is not to be built yet: the evidence for it does not exist.
2. **Changes: a verdict on a calibration example must be tied to the account key that wrote it.** The evidence for this exists now, from last night's nine marks.
3. **Changes: two written conventions inside columns that already exist.** They need no change to any table, and they are enough for the first Jev run.
4. **Changes: the claim that the database already holds the owner's acceptance rule is too strong.** It holds only when the claimant on the obligation is the one who did the work.
5. **Does not change:** the four databases, the obligations tables, their four kinds of discharger, the value `cannot_judge`, the first slice of the agreed design, and the rule that nothing is built before evidence asks for it.
6. **Not proposed:** a new kind of discharger, a table of questions, a stored circuit, a column for later outcomes, any rename.

---

## How to read this

Paper only. No SQL was run, no database was opened, and nothing was built. "Exists" means the code on `main` defines it. I did not check what the live databases hold.

| Short name | File | Read at commit |
|---|---|---|
| PLAN | `vocabulary-working/earlier-plans-and-foundation/plan4/REPORT.md` | `3acb4f4` |
| NOTE | `.../foundation/notes/C-schema.md`, the designer's note that PLAN section 5 rests on. PLAN corrects it: where they differ, PLAN holds | `3acb4f4` |
| SYN, CIRCUIT | `SYNTHESIS.md` and `first-circuit/grader-verdict-circuit.md` | `0edeb13` |
| RULINGS | `docs/vocabulary-stage/TRANSITION-PLAN.md` on `zoe/vocab-m1` | `ef0c692` |
| CD-092 draft | `decision-drafts/CD-DRAFT-known-verdicts-and-graders.md`, status "proposed" | `0edeb13` |
| MARKS, JEVQ | `evals/grader-calibration/consensus-2026-12-23.md` and `jev-questions-2026-12-23.md` on `ivy/calibration-repairs`. Not in my brief; found while reading | `e0697c3` |
| SCHEMA | `lib/platform-schema.mjs` on `main` | `26d17de` |
| EXP | `experiments/schema.sql` on `main` | `26d17de` |

All other code is at `26d17de`.

Terms used here:

- **Obligation:** "Something that must be done by someone other than the one who claimed it is needed" (`GLOSSARY.md:99`).
- **Claimant:** the party named on an obligation who may not discharge it.
- **Discharge:** to close an obligation as done.
- **Judgment:** a verdict on evidence, from the closed set at `lib/vocabulary.mjs:75`.
- **Small gate:** one narrow question with a fixed set of answers. It is not the approval gate at the end of a step.
- **Append-only:** the database refuses to change or delete a row.
- **Known verdict:** the confirmed right answer for a calibration example, against which a grader is measured.
- **Jev:** a model that answers narrow typed questions. **Noul** is its yes-or-no question.

"Judge" is on the glossary's avoid list for graders and raters (`GLOSSARY.md:110`, `:140`). I use it only for the slot "who or what answers a small gate", as SYN does.

---

## 1. The agreed shape, restated

**Rules for every table** (PLAN:129-138): store acts and compute status; two times on every act; unknown is a value; an organisation on every new row; nothing a status depends on can be deleted; prohibitions go in the database, and duties to act by a time go to the scheduled sweep.

**Four databases, kept apart** (PLAN:211-221): platform, agent bus, experiments, developer reports. A reference across them is a stable id that a scheduled count checks. The database cannot enforce it.

### Agreed for the first slice

| Entity | Identified by | Relates to | Append-only | Database | Today |
|---|---|---|---|---|---|
| **Acceptance** (or refusal) | Its own row, about one piece of work and one attempt | A bus work item or an obligation; the doer; the criterion; the hand-back; the accepter | Yes, "never edited or deleted" (PLAN:178) | Platform | **Designed only.** No table of that name in the code I searched |
| **Link from a key result to its work** | NOTE:92 gives unit, goal, position | Goal evidence to work, with criterion and accepter named first (PLAN:193) | Yes, with an end mark (NOTE:92) | Platform | **Designed only.** `goal_evidence.obligation_id` exists (SCHEMA:1194), but I found no code in `lib/` that uses it |

### The rest of the target, built when evidence asks

| Entity | Identified by | Relates to | Append-only | Database | Today |
|---|---|---|---|---|---|
| **Unit of work** | Id, and a key within the organisation (NOTE:82) | Requester, criterion, decision | Row fixed; events added | Platform | **Designed.** Thirteen partial forms exist (PLAN:201) |
| **Obligation**, one kind of unit | `id`; `unique (org_id, key)` (SCHEMA:1128) | Organisation, project, claimant, discharger | Row changes only through `obligation_events`, which is append-only (SCHEMA:1144-1161) | Platform | **Exists** (SCHEMA:1108-1193) |
| **Criterion revision** | Unit and revision number | Unit; cited by an acceptance | Yes | Platform | **Designed** |
| **Claim, hand-back** | Own rows | Unit, identity | Yes; a claim has an end mark | Platform | **Designed.** Today they are `status` and `result` on the bus `work_items` (`docs/agent-bus/schema.sql:71-87`) |
| **Identity, binding, body** | One actor id, reusing existing ids | Keys, sessions | Identity fixed | Platform | **Designed as one registry.** Today: `users`, delegate `agents`, bus `agents`, bus `agent_sessions` |
| **Run** | `id` | Project, stage, parent run | Identity protected; other columns change (SCHEMA:1248-1262) | Platform | **Exists** (SCHEMA:1220) |
| **Goal, key result** | `key`; goal and position | Evidence, judgments | No. The foreign keys delete child rows with the parent (SCHEMA:838, 853) | Platform | **Exists** without a real date, holder or organisation (SCHEMA:830-853) |
| **Achievement** | Own row | Goal, the verdicts it cites | Yes | Platform | **Designed** |
| **Acted-for record** | `id` | Actor, person, authority, subject | Yes (SCHEMA:1079-1086) | Platform | **Exists** (SCHEMA:1046) |
| **Finding** | `F-nnn` | Its events, projects | Yes (SCHEMA:1949-1958) | Platform | **Exists** (SCHEMA:1925-1947) |
| **Decision record** | `CD-nnn` and version | Acted-for record | Yes (SCHEMA:2072-2081) | Platform | **Exists** (SCHEMA:2051-2067) |
| **Calibration item, run, verdict** | `id` each | Item to verdict; run to verdict | Yes (SCHEMA:1754-1763) | Platform | **Exists** (SCHEMA:1707-1751) |
| **Verdict**, general | Not stated | Subject, criterion, who gave it | Every one kept (PLAN:84) | Not stated | **Left out on purpose.** "General table DEFERRED" (NOTE:123). Kinds of it exist: `evidence_judgments`, `runs.verdict`, `calibration_verdicts`, `experiment_validity_events` |
| **Grader prompt** | sha256 of its text | Experiment runs | Yes (EXP:277-282) | Experiments | **Exists** (EXP:270) |
| **Experiment run** | Experiment, arm, task, repeat | Arm, grader prompt | Yes (EXP:257-262) | Experiments | **Exists** (EXP:225-255) |
| **Event, observation, signal rule** | Bus `events.delivery_id` | Work items | Designed so; today only a comment says it | Agent bus | **One table for three jobs** (PLAN:208) |
| **Dependency, gap, intake, grant to a platform agent, charter** | As in NOTE | Units, identities | Yes | Platform | **Designed** |

---

## 2. What the new basis asks of the records

The full statement: "a small gate is an obligation with a judgment" (SYN:61). In SYN's words the shape is "a question with a closed set of answers, put to a judge over a stated state, with a place to go when the judge cannot tell, recorded with who judged and on which version" (SYN:42).

Hugo corrected Zoe's first version. This is **not** the workflow definition, which is a fixed list with no branch. It is **not** the code in `lib/gate-*.mjs`, which is a signed decision on a pull request and "should not be made generic" (SYN:46-47).

Three gates follow, one settled by code, one by Jev, one that can reach a person. The questions and answers are CIRCUIT's. **The rows are illustrations.** Nothing writes them today, and values in angle brackets are placeholders.

### Gate A, settled by code: does every number in a requirement occur in a source?

G3 on `srs-2-twin`, requirement FR-014 (CIRCUIT:164, 299).

| Field | Value | Where it would go | Status |
|---|---|---|---|
| Obligation | kind `check`, step `srs`, claimant `phase_agent:srs`, discharger `platform`, `blocks_gate` false | `obligations` (SCHEMA:1108-1131) | **Exists** |
| Which text | `srs-2-twin`, FR-014, document hash `2dcbc6fd…` | `obligations.subject`, free-form jsonb (SCHEMA:1116) | **Exists**, with no fixed shape |
| Question | "does every number in a requirement occur in a source?" | none | **Missing** |
| Judge | code: the check and its commit | `obligation_events.by_ref` holds a name only (SCHEMA:1139) | **Partly**; no version |
| Answer | no: 80 is in no source | `obligation_events.evidence`, but only on a discharge | **Missing for "no"** (see below) |
| Judgment | `fail` | none on an obligation | **Missing** |
| Probability | none, since code settled it | none | Not needed here |
| Evidence looked at | "a title (required, 1 to 80 characters after leading and trailing spaces are removed)" (`twin.md:403`), and the sources' hashes | none for a fail | **Missing** |
| Rule | the check's own code, at its commit | none | **Missing** |

**Why "no" has nowhere to go.** An obligation event can only be `open`, `discharged`, `expired` or `waived` (SCHEMA:1138). None of them says "judged, and it failed". Today's code agrees: `recordGateChecks` discharges only when `readiness?.state` is `"passed"` (`lib/obligations.mjs:219`), and "A failed effect discharges nothing" (`lib/obligations.mjs:315-316`). So a failed check leaves an open obligation and no trace that it was judged. The agreed vocabulary says the opposite must hold: "Every verdict is kept, so a grader run again cannot quietly replace a fail with a pass" (PLAN:84).

### Gate B, settled by Jev or a language model: does a cited criterion exercise this refusal?

G9(b) on `srs-2-reference`, requirement FR-010 (CIRCUIT:179, 280).

| Field | Value | Where it would go | Status |
|---|---|---|---|
| Obligation | as gate A | `obligations` | **Exists** |
| Which text | FR-010 and AC-017, document hash `8f63417b…` | `obligations.subject` | **Exists**, no fixed shape |
| Question | "Does a cited criterion exercise this refusal?" and its version | `grader_prompts` stores a text under its own hash (EXP:270-276) | **Exists under another name, in the experiments database.** Nothing on an obligation points to it |
| Judge | kind, model and its version, effort | `calibration_verdicts.rater_kind`, `model`, `reasoning`, `harness_fingerprint` (SCHEMA:1738-1743), for calibration only. The kinds `code`, `jev`, `model`, `person` exist at `lib/commands/experiments.mjs:30`, for a whole experiment only | **Exists under other names; missing** for a small gate |
| Answer | yes | `obligation_events.evidence` | **Exists**, no fixed shape |
| Judgment | `pass` | none | **Missing** |
| Probability | Jev's figure for "yes" | none in the platform database; `experiment_runs.detail` can hold it (EXP:247) | **Missing** |
| Evidence looked at | `reference.md:351`, "…showing "There must be at least one active Administrator" and changing nothing"; exercised by AC-017 at `:766` | `obligation_events.evidence` | **Exists**, no fixed shape |
| Rule | the cut-off that turned the figure into yes | none | **Missing** |

### Gate C, which can reach a person: may this open item wait?

G13 on `srs-2-reference`, open item OI-007 (CIRCUIT:183, 284). A model or Jev answers first. Only "changes the product" goes to a person.

| Field | Value | Where it would go | Status |
|---|---|---|---|
| Obligation for the first judge | as gate A | `obligations` | **Exists** |
| Question | "If this item is decided later, could the product behave differently from what the document says?" | as gate B | **Elsewhere** |
| Answer | no, it can wait | `obligation_events.evidence` | **Exists**, no fixed shape |
| Judgment | `pass` | none | **Missing** |
| Evidence looked at | "FR-003 and FR-005 state the behaviour; the provider is a design choice" (`reference.md:1098`) | `obligation_events.evidence` | **Exists**, no fixed shape |
| Probability, rule | as gate B | none | **Missing** |
| **Obligation for the person** | key `open-item:<project>:OI-007`, kind `decision`, discharger `person`, claimant `platform:setup`, step `architecture`, `blocks_gate` true | `openItemObligation` (`lib/obligations.mjs:242-257`) | **Exists and is in use today** |
| The person's answer | the decision, who made it, the register's commit | `obligation_events.evidence` (`lib/obligations.mjs:278`) | **Exists** |

Part of the route to a person exists. The item has its obligation from the moment it enters the register, but that obligation is due at the architecture gate. If a judge answers "changes the product", the item is needed at the SRS gate instead. `obligations.step` cannot be edited (SCHEMA:1153-1159), and `openObligation` returns the existing row for the same key. So moving the due point has no path today. This is my inference from the code.

### What the three gates show

| Asked of the record | Platform database, on an obligation | Elsewhere |
|---|---|---|
| Who must answer, by when, does it block | Exists | |
| Who may not answer | Exists, with limits (section 4, conflict 4) | |
| An answer of "yes" | Exists, unshaped | |
| **An answer of "no"** | **Missing** | `run_events.attrs`, unprotected |
| The question and its version | Missing | `grader_prompts`, experiments |
| Kind and version of the judge | Name only | `calibration_verdicts`, for calibration items |
| Probability | Missing | `experiment_runs.detail`, free-form |
| The rule used | Missing | `grader_calibrations.rule`, per calibration run |

**Today's grader is recorded one step coarser.** The SRS unit sends every score, and the first 500 characters of every finding, to `run_events.attrs` (`lib/intelligent-unit.mjs:262-265`). That table is meant to be append-only, but SCHEMA holds no trigger that protects it.

---

## 3. What is missing: the smallest set

Two changes to tables, then two conventions that change no table.

### Addition 1: tie a calibration verdict to the account key that wrote it

- **What.** On `calibration_verdicts`: a nullable `acted_for_id`, a new action word in the acted-for record's list, and a trigger that refuses a label whose platform agent differs from the one on that record. An `ob` command writes both rows.
- **The one reason.** A platform agent's label names its writer in typed text (`label.mjs --rater-id`), so three agreeing labels could all come from one writer.
- **First real use.** Platform agents' labels on the nine SRS items.
- **What would justify it.** Platform agents confirming known verdicts, and marks that cannot be recorded safely.
- **Does that evidence exist? Yes.** The owner: "I will take Their consensus" (RULINGS:87). And: "Nothing has been written to the database: `label.mjs` writes SQL, and its rater id is typed text, not tied to an account key" (MARKS:54).
- **Pattern to copy.** `journal_entries` on branch `hugo/journal` has this shape (migration `063-journal-entries`, not on `main`). `account_key_id` is already on acted-for records (SCHEMA:2157).
- **Two limits.** The limited login can insert acted-for records directly (SCHEMA:1899), so SQL written by hand could still forge a pair. And "The keys of all platform agents sit in one Doppler configuration" (PLAN:145). The key makes a false name deliberate; it does not make it impossible.
- **Still needs the owner.** The database does not change during the vocabulary stage. He lifted that once, for the journal only (RULINGS:103).

### Addition 2: one append-only table of judgments

- **What.** One row per answer to one small gate, in the platform database. It is the "general verdict" that NOTE:123 deferred.
- **The one reason.** An obligation cannot record a "no", and every verdict must be kept.
- **First real use.** A production SRS run whose verdict is worked out from small gates.

| Field | Why it cannot be left out |
|---|---|
| The obligation it answers | Carries the project, the claimant and the due point, so none is repeated |
| What was judged: the part, and the hashes of the document and of the sources shown | A verdict is about "one version of one thing" (PLAN:84) |
| The question's hash | Finds the exact words in `grader_prompts` |
| The answer, and the judgment from the existing closed set | The answer is the gate's own word; the judgment is what code counts |
| The judge: kind, id, version | Kinds as at `lib/commands/experiments.mjs:30` |
| Probability; empty when there is none | SYN:165: "This cannot be added afterwards" |
| The quoted sentence | CIRCUIT:149: code checks that it is in what the judge saw |
| The rule: cut-offs, or the check's commit | The same figure can mean yes under one rule and no under another |
| The run; when recorded | Joins to cost and to the model calls |

- **What would justify it.** Both of these: (a) an experiment in which the full circuit beats "the one prompt after the code stage", which is the comparison CIRCUIT names as what "would count against the circuit" (CIRCUIT:402); (b) a named first reader, for example the message that tells the writer which questions failed.
- **Does that evidence exist? No.** No model has been run on these questions. CIRCUIT:386 says the exercise does not show "That the circuit beats the one prompt".
- **Until then** the answers belong in the experiments database (convention B).

### Convention A: what a label says about itself

`calibration_verdicts.detail` is already a free-form object (SCHEMA:1746), and today a label uses it for `reason` only. Five agreed keys would cover the rest: hashes of everything judged; the hash of the rule applied; what the marker had seen; the hash of its marks and where it was posted before reading others; and whether the marker wrote the item.

- **The reason.** A known verdict can go out of date when a rule changes, and nothing records which rule it was given under.
- **Evidence: exists.** `srs-3-reference` is "pass" in the manifest, and all three markers call it bad under today's rule (MARKS:23, 33).
- **The same place can hold a grader's findings as text.** `run.mjs:224` keeps only `assessed.findings.length`. CIRCUIT:409 asks for the text, because without it "nobody can see why a grader failed good work".

### Convention B: small-gate answers in the experiments database

`experiment_runs` is append-only, allows one row per question ("The task or question, as the experiment names it", EXP:229), and has `detail`, `cost_usd` and `grader_prompt`. The probability, answer, quote, cut-offs and document hash go in `detail`.

- **The reason.** The first Jev run needs its probabilities kept.
- **Evidence: exists.** JEVQ plans that run and says it is "Blocked": no TypeSafe key (JEVQ:73).
- **Three things to watch.**
  - `score` is the grade of the run. A probability must not go there.
  - `model` may not be empty (EXP:233), so a gate settled by code has no honest value for it. Code's results can sit in a row for the whole document.
  - `ob` demands a stored prompt only when the experiment's judge kind is `model` (`lib/commands/experiments.mjs:444`). For Jev the question's hash is optional, so the plan for the run has to require it.

### Considered and not proposed

| Not added | Why |
|---|---|
| **A discharger kind for a model or Jev**, which SYN:65 and CIRCUIT:411 list as a gap | I disagree that it is needed. The discharger says who is answerable; the judge is what they used. When a platform check asks Jev, the platform is still answerable. Mixing the two would let a model hold an obligation. The kind of judge goes on the judgment |
| A table of question texts | `grader_prompts` holds them. A hash of the text is already a stable reference across databases |
| A column for "what happened later" (SYN:68) | If a judgment names the document's exact version, a person's later decision can be joined to it. This is inference; it needs testing against `gate_cards.head_sha` |
| A route for "cannot tell", or a circuit stored as data (SYN:67, 69) | These are code and form, not records of what happened. Nothing walks a circuit yet |
| A stored consensus | A consensus is several marks and a counting rule. Store the marks; compute the consensus |
| A column for each independence axis | The model axis follows from the writer's model and the judge's. PLAN:291 calls the record "Forced", so check this again when Addition 2 is designed |

---

## 4. Conflicts

**1. "Cannot judge": the value survives, the answer does not.**
The owner: "Just use JEV Noul which only output binary judgement yes or no." Zoe reads this as "no third verdict", for the SRS grader (RULINGS:89).

- CIRCUIT:154 proposed replacing "when you cannot tell whether a criterion is met, it is not met" with "cannot judge". **For the SRS grader that proposal falls.** The existing sentence stays closer to his ruling.
- `cannot_judge` in `lib/vocabulary.mjs:75` must stay. Code sets it when **no judgment was obtained**: a failed grader turn maps to it (`lib/run-outcome.mjs:53`), and so does a round of the other grading loop with too few scores (`lib/grade-refine-loop.mjs:165`). One of the 20 Dec results was such a failed call, "error 502" (CIRCUIT:377). Calling that "fail" would blame the document for a network fault.
- The reconciled rule: **no judge may answer `cannot_judge` for the SRS; code may still record it when no answer came back.** This is my reading, and it needs agreement.
- `input_missing` is untouched. Code sets it at G1, before any judge is asked.

**2. Jev's yes-or-no question does not return yes or no.**
Our own skill file defines a Noul as "the probability that a statement is true" (`.claude/skills/typesafe-ai/SKILL.md:17`). Code must turn the figure into an answer, and two rules now differ on the middle band:

| Source | Between 0.3 and 0.7 |
|---|---|
| `experiments/PROTOCOL.md:45` | "in between goes to a person" |
| JEVQ:51, a proposal | Ask once more with more context; if still unsettled, a blocking gate counts it as the bad answer |

JEVQ keeps the owner's two verdicts and records the doubt. The records serve either rule, provided the probability and the cut-offs are both kept. The plan's older trigger for Jev, "A Jev key exists and a test shows at least a 15% gain" (PLAN:376), is also overtaken for this grader, on Zoe's reading.

**3. The consensus rule for known verdicts contradicts the code, and last night's marks do not meet the draft rule.**
`lib/known-verdicts.mjs:42` returns no identity for a platform agent, so its labels never count. The newest allowed label wins (`:72-80`), so a later consensus could replace the owner's own mark. CD-058 still says only the owner, or a person he names, may confirm. CD-092, which changes this, is a draft. Its conditions on blindness, authorship and exact text are Ivy's, not the owner's words (CD-092 draft:40).

| What the draft rule needs | Recorded today | Last night's marks |
|---|---|---|
| **Who marked** | `rater_kind`, `rater_id` as typed text | Hugo, Ivy, "Zoe's reader" |
| **By which account key** | **Missing** (Addition 1) | None written to the database |
| **Blind or not** | **Missing** (convention A) | One of three blind (MARKS:13) |
| **On which exact text** | `calibration_items.artifact_sha256`: the document only | See below |
| **Under which rule** | **Missing** (convention A) | Given in the notes |
| **Marker is not the item's writer** | No author column. The seeded label's reason says "by its author" (SCHEMA:1774) | All nine items carry Zoe's author label. Whether Zoe's reader is separate from Zoe is open |
| **Model of the marker** | `model`, may be empty | "none of the three ran on that model" that the owner named (MARKS:13) |

So all nine marks agree, yet **no marker clearly meets every draft condition**. Hugo and Ivy were not blind; the blind one worked for the author.

The document's hash alone does not say what was judged. `srs-3-reference` and `trap-srs-b-no-source` have the **same** hash (SCHEMA:88, 91), because the trap is the same document shown without its sources. So do `srs-1-twin` and `trap-srs-a-writer-rubric` (SCHEMA:85, 90). A mark must therefore name the item, the sources and the rubric as well as the document.

**4. The obligation's rule is not the acceptance rule.**
SYN:61 says the owner's acceptance rule "is already held by the database at this grain". The plan says otherwise: "An obligation's rule (requester is not doer) is the wrong rule for general work, which needs doer is not accepter" (PLAN:99). The code explains both. The claimant is "who claimed it is needed, **or** who did the thing to be confirmed" (`lib/obligations.mjs:7-8`, my emphasis).

- For a step's required checks the claimant is the phase agent that did the work (`:218`). There the acceptance rule does hold.
- For a request for revision the claimant is the person asking (`lib/send-back.mjs:89`). There it does not.
- **For small gates: the claimant must always be the one who did the work being judged.** This needs no new column.

Three weaknesses in the present check, all read from the code:

- **It compares text.** `discharged_by <> claimant` (SCHEMA:1130). One party under two names passes.
- **An unknown claimant passes.** An open item with no recorded origin gets the claimant `unknown:unknown` (`lib/obligations.mjs:228`), and anyone can discharge it. The agreed principle is that "an unknown can never satisfy 'someone else'" (PLAN:135).
- **`discharger_kind` is recorded and not enforced.** Neither the trigger (SCHEMA:1164-1191) nor `dischargeObligation` (`lib/obligations.mjs:117-123`) compares it with who discharged.

**5. One obligation per question multiplies rows, and units of work.**
The plan makes an obligation one kind of unit of work, "one request and one acceptance criterion in, one decision out" (PLAN:85). CIRCUIT:256 counts 242 first-judge questions in the worst case for one document.

| Reading | Rows for one document, if every question is answered yes |
|---|---|
| Literal: one obligation per question | 242 obligations, 242 opening events, 242 closing events, 242 judgments: **968** |
| One obligation per document version, one judgment per question | 1 obligation, 2 events, 242 judgments: **245** |

I recommend the second. A separate obligation is opened only when an answer has to wait for someone, as in gate C. What an obligation adds is a due point, an expiry and blocking, and a question answered within one run uses none of them. The meaning is kept: every judgment still answers an obligation, and its claimant still cannot be its judge. **It is a looser reading of the sentence the owner accepted, so he should be told.** With the literal reading, small-gate obligations must also stay out of any future unit-of-work table.

**6. A grader's verdict must not start blocking the person's gate.**
"The scores are decision support for the person's gate, not a condition for reaching it" (`lib/intelligent-unit.mjs:181-182`, the owner's decision of 1 Dec 2026). An open obligation with `blocks_gate` true refuses the approval (`lib/obligations.mjs:182-187`). So small-gate obligations for a grader carry `blocks_gate` false, unless the owner changes that decision.

**7. The second judge.** CIRCUIT:150 sends doubt to "a second judge, a different model". The owner allows that "in experiments only" (RULINGS:90). In production that route is gone. The record needs no change: a second opinion is one more row.

**8. The acceptance table's standing is unclear.** It is the centre of the first slice and rests on five decisions put to the owner. On who accepts in the first 14 days he answered: "I don't think we need to overcomplicate that right now" (RULINGS:91). That is neither a yes nor a no to the table.

---

## 5. What does not change

- **Four databases, joined by stable id.** A question's hash is such an id, so the new basis gives no reason to merge them. None of the three triggers at PLAN:221 has been met by anything I read.
- **The `obligations` and `obligation_events` tables.** No new column, kind, state or discharger. `check` already covers a small gate.
- **The judgment set.** All four outcomes of the circuit's verdict rule are already in it (CIRCUIT:14).
- **An acceptance is not a judgment.** A judgment answers one question about one version. An acceptance ends a piece of work, and comes from a party with the right to end it. The two stay separate records, and an acceptance may cite judgments. Merging them would let 242 machine answers look like 242 acceptances.
- **A person's approval at the end of a step**, and all of `lib/gate-*.mjs`. SYN:246: "The approval of a step by a person stays as it is."
- **The unit of work as the general thing, the obligation as one kind of it.** The new basis is about small gates and does not reverse this.
- **Status is computed.** The verdict on a document is worked out from its judgments by code, as is a consensus from its marks.
- **The first slice as designed:** acceptances, and the link from key result to work. Conflict 8 concerns whether and when, not the shape.
- **PLAN's honest limit.** Between two platform agents, "someone else accepted it" is "true by convention and not by construction" (PLAN:149). An account key on a label does not lift that.
- **PLAN's corrections for any later slice** (PLAN:223-229). A key check takes the key and not its hash; schema changes need a safer way in; every rule gets a planted violation. Both additions here owe one: a label under another platform agent's name, and an edit of a stored judgment. Each must be seen to be refused.
- **Mirroring obligations into a unit table still waits.** The parties are still text, as PLAN:227 says.
- **The build rule.** The database phase reshapes what exists; a new table comes with its first reader (RULINGS:65).
- **All names.** "Judgments" above is a description, not a proposed table name.

---

## 6. Open questions

### For the engineer (Hugo) and the evaluator (Ivy)

| # | Question | Who | My recommendation |
|---|---|---|---|
| 1 | One obligation per question, or per document version? | Hugo | Per document version, and tell the owner |
| 2 | Is "the claimant is the one who did the work" the fixed rule for small gates? | Hugo | Yes |
| 3 | Should an obligation with an unknown claimant refuse a discharge? | Hugo | Yes. It is a gap today, apart from this design |
| 4 | Is it intended that `discharger_kind` is not enforced? | Hugo | Find out before relying on it |
| 5 | How is a due point moved earlier, as gate C needs? | Hugo | A new obligation that names the old one; check first |
| 6 | What happens to an unsettled Jev answer? | Ivy, Hugo | JEVQ's rule. Then say in `PROTOCOL.md` how it differs from "goes to a person" |
| 7 | May code still record `cannot_judge` when a call failed? | Both | Yes |
| 8 | Which hashes make up "the exact text"? | Ivy | Document, each source, and the rubric with the rules loaded beside it |
| 9 | Does `experiment_runs` fit one row per question at the size of the planned run? | Both | Try it on paper with G9 first |

### For the owner only

1. **Does "yes or no only" hold for the SRS grader alone, or for every grader?** Another grading loop also uses "cannot judge" today.
2. **What makes a consensus count?** How many platform agents must agree; may the writer of an example, or a helper working for the writer, be one of them; must one of them run on a stronger model than the grader's? Last night's nine marks count or not depending on this.
3. **May the calibration change (Addition 1) come before the database phase, as the journal did?** Without it, platform agents' marks stay outside the database.
4. **Is the acceptance table still wanted as the first thing built,** after "I don't think we need to overcomplicate that right now"?

Questions 1 and 2 are already on the list in the decision drafts (`RULINGS.md:142-144` in the `decision-drafts` folder). Questions 3 and 4 come from this paper.

---

## Limits of this paper

- I read code and documents, not the live databases. Whether any table holds rows is unknown to me.
- The three gates' answers are CIRCUIT's, by one reader who knew the expected results. I checked the quoted lines for all three gates against the files.
- MARKS, JEVQ and CD-092 are drafts on branches. None is a ruling.
- RULINGS has gained one entry since `ef0c692`: the owner went to sleep and asked for the work to go on. It changes nothing here.

---

## Read by Ivy, 23 Dec 2026

Ivy checked this paper's claims about calibration against `lib/platform-schema.mjs` on `main`. Her answer in short, then her words in full.

- **Addition 1 is what a consensus needs from the database, and no more.** Beside it, three things that are not tables: code that counts a consensus (who must agree, the owner's own mark outranking it whatever the dates, a split recorded as contested); rows for the three new calibration items before any mark can point at them; and closing the gap by which hand-written SQL can still forge the pair of rows, which she would include in Addition 1.
- **One obligation per document version: decide it and tell the owner in one line.** The answers are kept one per question either way, and it can be split later without losing a record.
- **"Cannot judge" only as code's mark when no answer came back: true.** A Jev answer between 0.3 and 0.7 is "unsettled", a property of the answer and never a verdict.
- **She agrees with refusing a discharger kind for a model:** the platform stays answerable.

Her message, unchanged:

```
Ivy on 2124, SCHEMA-RECONCILED.md at 15524a7. I checked its calibration claims against lib/platform-schema.mjs on main.

YOUR (2), Addition 1, is it what the consensus needs? For the database, yes, and no more. Three things are needed beside it, none of them a table:
a. CODE, not schema: lib/known-verdicts.mjs must count a consensus, which the paper rightly says to compute, not store. That means: the counting rule (all named platform agents, or a quorum; whether the item's writer counts); an owner's label outranks a consensus whatever their dates, where today the newest label wins; and a split is 'contested', not a verdict. Without that code the column records who wrote each mark, and nothing turns three marks into a known verdict.
b. The new items need rows in calibration_items (id, kind, artifact_sha256: schema lines 1707-1713) before a label can reference them: srs-1-twin-v2, srs-3-reference-2026-12-23, srs-3-twin-2026-12-23. That row is what binds a label to one version of the text, so the artifact hash need not be repeated in detail.
c. The limit it names is real: line 1899 grants the limited login insert on acted_for_records, so hand-written SQL can still forge a pair. Revoking that, with ob writing both rows through a definer function, closes it. The same gap I raised on #744. I would include it in Addition 1, not leave it as a limit.
Convention A is right. One change: 'whether the marker wrote the item' needs a definition before it is a key. For trap a, Zoe's and Hugo's readers wrote no item, but the writer of the calibration set did.

YOUR (3), one obligation per document version, 245 rows against 968: decide it, and tell him in one line. The answers are kept one per question either way, in Addition 2 or in experiment_runs. The obligation only says who must answer and by when. Nothing the owner judges changes, and it can be split later without losing a record. Asking him would spend his attention on a storage choice.

YOUR (4), cannot_judge only as code's mark when no answer came back: true, and it matches my I2 paper. A Jev answer between 0.3 and 0.7 is 'unsettled', a property of the answer and never a verdict.

SECTION 6, my numbers:
6. Unsettled Jev answer: ask once more with richer state; if still unsettled, at a blocking gate it counts as the bad answer and the finding says 'unsettled'; every probability is kept. It differs from 'goes to a person' in that no person is asked during the run; the person sees it at the gate as a finding. I will write that into PROTOCOL.md when the run is planned.
7. Yes: a failed call is not an answer. For calibration it counts as neither pass nor fail, and the run says so.
8. The exact text: the document; each source file as given, including an empty set for trap b; the rubric and metrics actually loaded, the override for trap a; and the guideline files the grader reads (srs-structure.md and the rest). srs-3-reference changed verdict because srs-structure.md changed, so a rule's hash is part of what was judged. For Jev, add the question's hash. Not the manifest: the marker must not have seen it.
9. Agree: try G9 on paper. Size of the planned run: about 35 requirements x 6 gates x 12 documents x 3 repeats is about 7,500 rows. Its model column has an honest value for Jev (jev-1.16.0); code's results go in one row per document, as the paper says.
I also agree with its refusal of a discharger kind for a model: the platform stays answerable.
```

## Confirmed by Hugo in the code on `main`, 23 Dec 2026

The paper's claim about the acceptance rule is true in all three parts. The rule is one line in the trigger `obligation_events_project` (`lib/platform-schema.mjs`, about line 1180): a discharge is refused when the one who discharges, `by_ref`, equals the `claimant` on the obligation. Both are free text written by the caller, and each must only be non-empty.

1. It holds only when the claimant written on the obligation is the one who did the work, and the discharger is written in the same spelling.
2. A claimant written as "unknown", or as anything that is not the doer's own reference, lets anyone discharge, the doer included.
3. `discharger_kind` is stored and checked against its list of four words. Nothing compares it with who discharges.

`lib/obligations.mjs` has the same comparison and no more (`assertDischargerNotClaimant`, line 63). **This is a gap in the code today, whatever the design becomes.** Hugo has not yet read the rest of the paper or its nine questions.

## Hugo on the nine questions of section 6, 23 Dec 2026

Read in the code on `main`; nothing was run against a live database. His message, unchanged. In short for the first five: one obligation per document version is the shape the code already has; the claimant must be written as the doer by whoever opens the obligation, since the table takes any text; an unknown claimant should be refused, but open items with no recorded origin exist today and need a way out decided first; the kind of discharger is a description today and not a rule; and a due point cannot be moved, only replaced by waiving the old obligation and opening a new one.

```
Hugo, on SCHEMA-RECONCILED.md (15524a7), section 6, the nine questions by number. Everything below was read in the code on main today; nothing was run against a live database.
1. Per document version. Agreed, and tell the owner in one line. One fact for it: an obligation's key is unique in an organisation (unique (org_id, key), lib/platform-schema.mjs about line 1128), and the step's check already has one obligation per step and commit, with the older commit's waived (lib/obligations.mjs 211-218). So "one per document version" is the shape the code has today; 242 per document would be the new thing.
2. Yes, but it is a rule code must keep, not one the table keeps. The table takes any non-empty text as claimant. Whoever opens the obligation for a small gate must write the doer there, in the same spelling the discharger will be written in.
3. Yes, refuse. The place is small: raiser() returns the party "unknown" when an open item has no raisedIn (lib/obligations.mjs 225-229), and neither the trigger nor assertDischargerNotClaimant looks at it. One caution before anyone builds it: open items with no recorded origin exist today as obligations of kind decision that a person discharges. Refusing those would leave them open for ever unless a person may waive them or name the origin. So the rule needs its way out decided first. I have not counted how many such rows are live.
4. I cannot show it was intended, and I think it was not decided either way. The file's own list of principles (lib/obligations.mjs 12-19) names four rules it enforces; the discharger kind is not among them. The column is checked against its four words when written and never compared with who discharges, in the trigger or in dischargeObligation. Treat it as a description today. Do not build on it as a rule.
5. A due point cannot be moved at all, earlier or later. The obligations table refuses every UPDATE that does not come from an event, and an event carries only a new state, who, evidence and a note (obligations_by_events_only; obligation_events_project). So your recommendation is the only way the code allows: waive the old one with evidence that names the new one, and open a new one under a new key. waiveOthers already does exactly this for a newer commit of a step. No change to a table is needed.
6. JEVQ's rule, with one condition from the records' side: the probability and both cut-offs are stored with the answer, so the other rule can be applied later to the same rows. I leave the choice of rule itself to Ivy.
7. Yes. A failed call is not an answer about the document. It must stay a mark that only code can write.
8. Ivy's. My one addition: two of the nine items share a document hash with a trap, as you found, so the item's id must be part of what a mark names, not only hashes.
9. On paper, it fits, with three limits. Rows: one row per (experiment, arm, task, repeat), unique; the question goes in task_key, which allows lower-case letters, digits, dot, dash and underscore, so "g9.q017" works and a raw question text does not. Size: ob takes at most 5,000 runs in one call (RUN_LIMIT, lib/commands/experiments.mjs 341), so 242 questions times 3 repeats times 2 arms, 1,452 rows, goes in one call. Limits: (a) model may not be empty, as you say, so a gate settled by code has no honest row of its own; (b) score must be between 0 and 1 and is the grade, so a probability there would be read as a grade by every comparison, and it must go in detail; (c) the table is append-only and the four columns are unique, so a wrong row cannot be corrected, only followed by another repeat. I have not tried a real insert: that would be adding a record, which is on your list of what not to start.
One disagreement to register, on "Considered and not proposed": none. I agree a model is not a discharger kind, for the reason you give.
```

