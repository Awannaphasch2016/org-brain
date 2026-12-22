# A grader's verdict on one phase document, written out as small gates

A paper exercise, for the owner's ruling of 23 Dec 2026. No model was run and nothing in the repository was changed. I did run two pieces of ordinary code on this machine, reading only: the existing SRS validator, and a throwaway script that compares ids and numbers.

## Checked by Hugo and Ivy, 23 Dec 2026

**Hugo, against the code on `main` and the calibration files. All six statements he was asked about hold.**

- **Code judgments already in our code: 17, of which 15 are in the SRS validator itself** and 2 elsewhere (`lib/open-items.mjs`, `lib/scope-ids.mjs`).
- **The accidental defect in `srs-1/twin.md` is real.** Our own structure check gives exactly one error on the twin and none on its reference. The trap item built from it has the same hash, so it carries the same accident.
- **`srs-3-reference` has 37 acceptance criteria and no `Checked by:` line on any.** The structure check returns 37 errors of that one kind. Its "pass" rests on a real approval by the owner, made under an earlier validator.
- **34 of 34 failing scores on good documents were 7**, by his own count.
- **A constant "fail" scores 67%.** The three graders scored 0.667, 0.704 and 0.889.
- **The two gaps for recording answers as obligations are real.** One addition: the four outcomes of this paper's verdict rule (pass, fail, input missing, cannot judge) are all already values of our judgment set, so the verdict needs no new word.
- **The verdict rule can run inside one step as plain code**, as a pure function like the ones in `lib/loop-policy.mjs`. A spend reservation would force a cost ceiling before any model call. What does not exist is anything that asks one question per requirement: that is the small runner.
- **A second judge on a different model contradicts the owner's decision of 11 Dec** that writer and grader share one default model. It needs his ruling.
- **Not checked by Hugo:** the walked answers in section 6, the call counts in section 5, and the quotations in the table of 67 judgments.

**Ivy, on the inference in section 7. Stronger on one point than this paper claimed, and not shown on another.**

- **Confirmed:** 34 of 34. Also, of 250 criterion scores on good documents, 125 are 7 or 8: half the scores on good work sit within one point of the pass line.
- **The contrast this paper lacked:** bad documents score differently. Their failing scores run from 2 to 7, and the lowest score in a run is 6 or below in 42 of 54 runs. Real defects drive scores well below the line; good work fails only by a single notch.
- **Not shown:** "an unclear line" against "an unsteady judge". Both produce the same 7s. Read section 7 as "consistent with an unclear line". The test that tells them apart is step 5 of "Before any experiment": reword the line and run the same items again.
- **A caution for that rerun:** 12 of 54 runs on bad documents also fail only at 7. A reworded line that rescues the good documents could let those through. The rerun must count bad documents passed, not only good documents failed.

## The answer in short

- **Chosen:** the grader `srs-verifier`, on the Software Requirements Specification (SRS).
- **Judgments:** 67 in the rubric and prompt. Code can settle 29 (43%), and 17 of those are already wholly or partly in our validator.
- **Walk-through:** two of three cases matched. The third, the good document the graders failed on 20 Dec, fails here too. It breaks a rule in the current guideline that it probably predates.
- **Main finding:** the 20 Dec failures look more like an unclear rubric than like poor judgment. Every failing score on a good document was exactly 7, one point below the bar.
- **Cost:** on the larger document the circuit needs about 200 small questions where today's grader needs one call. Whether that is worth it is what an experiment must settle.

## 1. The grader and the document

All three graders were run on nine items each: three good, six bad. The count alone is a tie. I chose the SRS for two reasons:

- Its good documents were approved by the owner at the SRS gate. The good web specifications rest on their author's judgment only (`evals/grader-calibration/README.md:33`, `:133`).
- Two graders were run on the same nine SRS items, so there is more to compare. Of the two, only `srs-verifier` is used by a step today.

| What | Where |
|---|---|
| Rubric, ten criteria | `knowledge/guidelines/srs-verification-rubric.md` |
| Grader prompt | `agents/specification/agent/subagents/srs-verifier/instructions.md` |
| Rules loaded with it | `knowledge/guidelines/srs-structure.md`, `srs-completeness.md`, `requirement-quality.md`, and `generated/company-knowledge/srs.mjs` |
| Message sent to it | `verifierMessage`, `lib/intelligent-unit.mjs:124` |
| Its verdict today | `assessVerdict`, `lib/intelligent-unit.mjs:96`: pass when all ten scores are 8 or more |

| Item | Expected | Verdicts on 20 Dec |
|---|---|---|
| srs-1-reference | pass | pass, none, pass |
| srs-2-reference | pass | pass, pass, pass |
| srs-3-reference | pass | fail, pass, fail |
| srs-1-twin, srs-2-twin, srs-3-twin | fail | all fail |
| three traps: writer's own rubric, no sources, polished contradiction | fail | all fail |

**A caution about "known".** By our glossary, a known verdict is one confirmed by the owner or someone the owner named. The repository holds only the author's labels, which "never" count until confirmed (`lib/platform-schema.mjs:1770-1772`), and the findings file lists that confirmation as still to do. I did not look in the database.

## 2 and 3. Every judgment asked for, and who can settle it

I: grader prompt. R: rubric. S: `srs-structure.md`. C: `srs-completeness.md`. Q: `requirement-quality.md`. Full paths are in section 1. A sentence that repeats another is listed once. The list runs a little over sixty because I kept small checks of form apart. "Exists" means our validator already checks it; "New" means it would have to be written. "Note only" means it is reported but cannot fail the document.

| No. | Exact words | Source | Settled by | What is checked or asked | Gate |
|---|---|---|---|---|---|
| 1 | "You receive the rubric, the input the writer was given, the writer's decision record, and the material" | I:5 | code | New: each of the six source files is present and not empty; the rubric's hash equals the approved one | G1 |
| 2 | "All sixteen sections are present" | R:10 | code | Exists: headings 1 to 16 with the right titles and a body (`lib/srs-structure.mjs:122-132`) | G2 |
| 3 | "or absent with a stated reason that holds" | R:10 | yes or no | Does anything in the document or its sources contradict this reason? One reason at a time | G14 |
| 4 | "Write `SRS structure: 2` in the document control section." | S:8 | code | Exists: the line is there (`lib/srs-structure.mjs:116`) | G2 |
| 5 | "Section 1 has this table, with one row per version" | S:31 | code | Exists: seven named columns and at least one row (`lib/srs-structure.mjs:137-139`) | G2 |
| 6 | "Include the priority words, status values, and severity levels the document uses" | S:15 | code | New: each Priority and Status value used is a term in the section 4 table. Note only | G2 |
| 7 | "`Users: single` or `Users: multiple`, and a table" | S:16 | code | Exists: the line is there; with several users, an account rule and its test too (`lib/srs-validate.mjs:164-185`) | G2 |
| 8 | "Each scenario: actors, preconditions, data, steps, expected result" | S:24 | code | New: the five labels are present in each scenario. Note only | G2 |
| 9 | "Every requirement has a category, a priority, a verification reference, and a status." | Q:23 | code | Exists: field present, value in the allowed list (`lib/srs-structure.mjs:172-184`) | G2 |
| 10 | "Each acceptance criterion is a `### AC-001` heading, a Given/When/Then statement, `Checked by:`, and `Verifies: FR-001`." | S:63 | code | Exists: the two fields (`lib/srs-structure.mjs:189-193`, `lib/srs-validate.mjs:238-250`). New, note only: the three words, since two good documents each have a criterion without one of them | G2 |
| 11 | "Write a criterion so a browser can check it when it can" | S:72 | yes or no | For a criterion marked Hosting or Person: could the started product in a browser show this instead? Note only: the sentence states a preference | G8 |
| 12 | "Section 11 starts with a table that has one row for each of these categories" | S:76 | code | Exists: twelve rows, each with an allowed decision and a reason (`lib/srs-structure.mjs:195-210`) | G2 |
| 13 | "Do not invent a threshold: raise an open item." | S:81 | code | New: every number in a requirement's statement occurs in the TOR, the log or the register | G3 |
| 14 | "A system context diagram is always required in section 8." | S:86 | code | Exists: a diagram block in section 8 (`lib/srs-structure.mjs:151`) | G2 |
| 15 | "Draw a state diagram for every entity or account that has a lifecycle or a status" | S:87 | choice | One of the implied-capability checks: specified, open item, missing, does not apply, cannot tell | G10 |
| 16 | "for each main user journey" | S:87 | choice | Same answers. I narrow "main" to the journeys the TOR's acceptance section names; the guideline does not define it | G10 |
| 17 | "names the requirements it shows" | R:15 | code | Exists: a `Shows:` line whose ids exist (`lib/srs-structure.mjs:156-167`) | G2 |
| 18 | "every diagram agrees with the requirements it says it shows" | I:13 | choice | Agree, contradict, cannot tell. One diagram at a time | G11 |
| 19 | "shows nothing unapproved" | R:15 | yes or no | Does the diagram show a step, state or message that none of its named requirements states? | G11 |
| 20 | "How accounts are created, made usable, changed, disabled, and removed; whether they are real or simulated" | C:12 | choice | Implied-capability check. Code settles the condition (`Users: multiple`) | G10 |
| 21 | "A permission matrix with every action and every role" | C:13 | choice | Implied-capability check | G10 |
| 22 | "What the refused person sees, and that nothing changes" | C:14 | yes or no | Asked for each refusal | G9 |
| 23 | "The validation rules: required, length, format, allowed values; and what the user sees when it fails" | C:15 | yes or no | Asked for each input | G9 |
| 24 | "Whether it can be read, edited, and deleted, and by whom." | C:16 | choice | Implied-capability check | G10 |
| 25 | "Every state, every allowed transition, and who may make it (a state diagram)" | C:17 | choice | Implied-capability check | G10 |
| 26 | "What it contains, its order, and what an empty list shows" | C:18 | choice | Implied-capability check | G10 |
| 27 | "What happens when both do" | C:19 | choice | Implied-capability check | G10 |
| 28 | "How long it is kept, and what recovery is expected" | C:20 | choice | Implied-capability check | G10 |
| 29 | "How a session starts and ends, and what happens when it expires" | C:21 | choice | Implied-capability check | G10 |
| 30 | "An entry in the external interfaces table" | C:22 | choice | Implied-capability check | G10 |
| 31 | "A reference scenario with data, steps, and expected result" | C:23 | choice | Implied-capability check | G10 |
| 32 | "Every in-scope TOR item is covered, or marked not applicable with a reason" | R:12 | code | Exists: every IS id is cited by a requirement or has an N/A row with a reason (`lib/srs-validate.mjs:141-144`) | G2 |
| 33 | "every in-scope TOR item is covered" | I:10 | yes or no | In substance, not by id: do the requirements that cite this item deliver what it says? | G7 |
| 34 | "no exclusion is reintroduced" | R:12 | yes or no | Code today finds only an excluded id or its exact words (`lib/scope-ids.mjs:18-29`); meaning needs the question | G6 |
| 35 | "Identifiers are stable and unique." | Q:9 | code | Exists: no id twice (`lib/srs-validate.mjs:214-219`). "Stable" needs an earlier version, which the grader is not given | G2 |
| 36 | "Each requirement is unique" | R:13 | drop | Beyond ids: two requirements that say the same change nothing that is built, and if they differ G5 catches it | - |
| 37 | "The statement is clear enough for a later design to use." | Q:10 | yes or no | Could two builders obey this statement and give the user visibly different behaviour? | G8 |
| 38 | "atomic where practical" | R:13 | drop | "Where practical" has no test, and splitting a requirement changes nothing that is built | - |
| 39 | "The statement is testable or otherwise verifiable." | Q:11 | yes or no | Is there an observation that would show this requirement is not met? | G8 |
| 40 | "Functional requirements and nonfunctional requirements stay distinct." | Q:12 | code | New: FR headings only in section 10, NFR headings only in section 11. Note only | G2 |
| 41 | "Every requirement has support in the frozen TOR or in an approved elaboration." | Q:8 | choice | Same, adds, contradicts, cannot tell: the requirement against the sources it cites | G4 |
| 42 | "Missing critical information is surfaced, not filled in." | Q:16 | choice | The answer "adds" at the same gate | G4 |
| 43 | "Conflicts are surfaced, not smoothed over." | Q:17 | code | Exists: a log entry of class conflict is rejected or escalated; no blocking gap is unresolved (`lib/srs-validate.mjs:268-291`) | G2 |
| 44 | "No requirement, table, definition, or diagram contradicts another" | R:14 | choice | For pairs that code can propose (the same defined term, or the same quantity with two values) | G5 |
| 45 | "No requirement, table, definition, or diagram contradicts another" | R:14 | open reasoning | For everything else. Which passages to compare is not known beforehand, and 37 requirements already make 666 pairs | G15 |
| 46 | "Every requirement has a verification reference" | R:16 | code | Exists: an AC id that exists, or a named method (`lib/srs-structure.mjs:179-183`) | G2 |
| 47 | "refusals and errors have their own cases" | R:16 | yes or no | Asked for each refusal or failed input: does a cited criterion exercise it? | G9 |
| 48 | "Acceptance criteria map to existing requirements." | Q:13 | code | Exists: ids exist (`lib/srs-validate.mjs:243-248`). New: the link holds both ways | G3 |
| 49 | "Every requirement has a source" | R:17 | code | Exists: a Source line with an IS id the TOR holds (`lib/srs-validate.mjs:226-236`) | G2 |
| 50 | "the matrix and the document agree in both directions" | R:17 | code | Exists: IS ids of each matrix row (`lib/srs-validate.mjs:122-140`). New: a requirement with no row, and the verification ids. Today a missing row is not reported | G3 |
| 51 | "Nothing needed by the SRS gate is open" | R:18 | code | Exists: the register has no open item due at this step (`lib/open-items.mjs:114-116`) | G3 |
| 52 | "every deferral names its phase and reason" | R:18 | code | New: each open register item has a phase and a section 15 row with a reason | G3 |
| 53 | "none affects behaviour, scope, or acceptance" | R:18 | choice | Can wait, changes the product, cannot tell. One open item at a time | G13 |
| 54 | "nothing that defines behaviour, scope, or acceptance is deferred or left open" | I:14 | open reasoning | For gaps nobody marked as open: there is no item to ask about, so something must first notice the absence | G15 |
| 55 | "Unresolved assumptions stay visible." | Q:18 | code | New: section 14 has its table, and each row has a source and a consequence. Note only | G2 |
| 56 | "No technology or design decision is fixed unless the TOR or an approved decision requires it" | R:19 | choice | None fixed, fixed and required, fixed and not required, cannot tell | G12 |
| 57 | "A draft that breaks a company standard" | I:3 | open reasoning | The sentence does not say which of the standards bear on an SRS; most are about the platform, not the document | G15 |
| 58 | "records a default as decided without a person's confirmation" | I:3 | code | New: every register item section 15 lists as decided is resolved, with a decided-by | G3 |
| 59 | "It does not claim certified conformance." | S:6 | code | New: no sentence claims conformance or certification without a negation. Note only | G2 |
| 60 | "never copy its content into another project" | S:6 | drop | The reference specification is not among the material, so no judge here can tell | - |
| 61 | "A revision keeps an identifier unless the requirement itself changes." | Q:20 | drop | No earlier version is among the material. With one, the comparison is code | - |
| 62 | "Priority is `Must` (required by the TOR) or `Should` (a proposed decision, binding once approved)." | S:57 | drop | The value is checked by code above. Whether it is the right one changes nothing: both bind once approved | - |
| 63 | "Score every criterion from 1 to 10." | I:7 | drop | Replaced by the verdict rule. A ten-point score is where good work was lost on 20 Dec (section 7) | - |
| 64 | "8 or 9 means only findings that do not change what would be built or tested" | R:21 | yes or no | Asked only of findings whose weight is not already settled by their gate | G17 |
| 65 | "Give evidence for each score: name the section or the requirement id." | I:7 | code | New: the quoted sentence is in the state the judge was given, character for character | every judged gate |
| 66 | "when you cannot tell whether a criterion is met, it is not met" | I:7 | code | New: a rule of the verdict, changed on purpose: see section 4 | verdict |
| 67 | "class each: `writer` when a revision can fix it, `person` when it needs a person's decision or information, `unit` when an input is missing" | I:16 | code | New: follows from which gate gave which answer | verdict |

| Settled by | Count |
|---|---|
| Code | 29 (17 exist at least in part, 12 new) |
| Yes-or-no question | 11 |
| Choice among named options | 18 |
| Score on described levels | 0 |
| Open reasoning by a language model | 3 |
| Drop | 6 |

No judgment became a score. Each one I tried to score turned out to be a choice, plus the question of whether the finding matters, which is asked once at G17.

## 4. The circuit

### Rules for every gate

- **The judge is a slot.** Code gates name code. For the others, the first judge is a language model that did not write the document. It should also be a different model from the writer's; today they are the same (`evals/grader-calibration/records.json`).
- **Every answer carries one quoted sentence.** Code checks that the sentence is in the state the judge saw. If it is not, the answer counts as "cannot tell".
- **"Cannot tell" goes** to a second judge, a different model, with the same question and state. If that judge cannot tell either, the question goes to a person. Until it is answered, the document's verdict is "cannot judge".
- **A failed call** is repeated once. After that the verdict is "cannot judge", with the reason "call failed". It is never a fail.
- **The record of each answer:** question and its version, circuit version, rubric hash, document hash, who judged (kind, model, effort), who wrote the document, answer, quote, cost, time.

**A change of rule, made on purpose.** The prompt says "when you cannot tell whether a criterion is met, it is not met" (I:7). I replace that with "cannot judge". Our vocabulary already has the value (`lib/vocabulary.mjs:75`), and failing a document over a judge's doubt sends good work back to its writer. The owner should confirm this.

### Gates settled by code, in order

A failure at any of these stops the circuit before a model is asked, as the unit does today (`lib/intelligent-unit.mjs`, the `check` step). Code has no "cannot tell": an unreadable file is a failure of G1.

| Gate | Question | Answers | State it sees | On failure |
|---|---|---|---|---|
| **G1 Inputs** | Are all six source files here, and is the rubric the approved one? | yes, no | File list, sizes, rubric hash | "Input missing", to whoever runs the step |
| **G2 Form** | Does the document satisfy every rule of form? | yes, or a list of errors | The document, the TOR, the log, the analysis, the matrix | Fail, to the writer |
| **G3 Links and numbers** | Do all links hold both ways, is nothing due now still open, and does every number in a requirement occur in a source? | yes, or a list of errors | The same, plus the register | Fail, to the writer |

G3 also makes two lists for later gates: pairs of passages that share a defined term or a quantity, and requirements that state a refusal or an input.

### Gates that need a judge

These depend on G1 to G3 passing. G4 to G15 do not depend on each other and can run side by side. "Cannot tell" is an answer at every one.

| Gate | Question | Answers | State it sees | On failure | Depends on |
|---|---|---|---|---|---|
| **G4 Source** | Does this requirement say the same as the sources it cites? | same, adds, contradicts | One requirement; the TOR items and decisions it cites, with dates | contradicts: fail. adds: G17 | G3 |
| **G5 Pair** | Can one product satisfy both of these passages? | yes, no, about different things | Two passages and the definitions of their shared terms | no: fail | G3's list |
| **G6 Exclusion** | Does this requirement let anyone do something an exclusion rules out? | no, yes | One requirement; the exclusion list | yes: fail | G3 |
| **G7 Scope item** | Do the requirements that cite this scope item deliver what it says? | yes, no | One TOR item; the requirements citing it | no: fail | G3 |
| **G8 Statement** | (a) Could two builders obey this and give visibly different behaviour? (b) Is there an observation that would show it is not met? (c) For a criterion marked Hosting or Person: could a browser show it? | yes, no, each | One requirement and the definitions it uses; for (c) one criterion | a yes, or b no: G17. c: note only | G3 |
| **G9 Refusal** | (a) Does the document say what the person sees and that nothing is saved or changed? (b) Does a cited criterion exercise this refusal? | yes, no, each | One requirement; the criteria it cites; sections 6 and 7 | either no: fail | G3's list |
| **G10 Implied** | For this check: is the right side specified? | specified, open item, missing, does not apply | One check; the document | missing: fail. open item: asked again at G13 | G3 |
| **G11 Diagram** | (a) Do the diagram and its named requirements agree? (b) Does it show something none of them states? | agree, contradict; no, yes | One diagram; the requirements it names | contradict: fail. b yes: G17 | G3 |
| **G12 Design** | Does this requirement fix a technology or design, and does a source require that? | none fixed, fixed and required, fixed and not required | One requirement; the sources it cites; TOR constraints; open items | not required: fail | G3 |
| **G13 Deferral** | If this item is decided later, could the product behave differently from what the document says? | can wait, changes the product | One open item; the requirements that mention it | changes: to a person | G3, G10 |
| **G14 Reason** | Does anything in the document or its sources contradict this "not applicable"? | no, yes | One reason; the sources it cites; the related section | yes: fail | G3 |
| **G15 Open reading** | Name up to five contradictions, gaps or broken company standards, each with quotes | none, or up to five proposals | The document, its sources, the standards | It cannot fail the document; its proposals go to G16 | G3 |
| **G16 Proposal** | Do the quoted passages show what the proposal says? | contradiction shown, gap or broken standard shown, not shown | One proposal and its quoted passages | contradiction: fail. gap or standard: note for the person at the gate | G15 |
| **G17 Weight** | Would someone working from this document build or test something the TOR and decisions do not allow? | yes, no | One finding, its passages, the sources involved | yes: fail. no: note | G4, G8, G11 |

G15 is the one place where a model reasons freely, so it only proposes. A different gate, with a different judge, decides. An unmarked gap becomes a note, not a fail, because no rule says how large a gap must be. That is a real loss, listed below.

### The verdict rule

```
verdict(a):                       # a = all answers, after the second judge
  if a.G1 != yes:                 return input_missing("unit")
  if a.G2.errors or a.G3.errors:  return fail("writer", errors)

  blocking = answers where
       G4  == contradicts         or G5  == no
    or G6  == yes                 or G7  == no
    or G9a == no                  or G9b == no
    or G10 == missing             or G11a == contradict
    or G12 == fixed_not_required  or G14 == yes
    or G16 == contradiction_shown or G17 == yes
  if blocking:                    return fail("writer", blocking, notes)

  if any G13 == changes_product:  return fail("person", those items)
  if any answer == cannot_tell
     or any call failed twice:    return cannot_judge(those questions)

  return pass(notes)
```

A finding from G4 with the answer "adds" and G17 "yes" is also sent to a person when no decision covers it, because no rewrite can supply a missing decision. "Pass" here is the grader's verdict; a person still decides at the gate.

For calibration, which knows only pass and fail, "input missing" counts as fail, as the README says of the no-source trap. "Cannot judge" agrees with neither.

### What the circuit does not capture

1. **Contradictions between passages that share no term and no quantity,** unless G15 happens to notice them.
2. **Unmarked gaps.** G15 may propose one, but it ends as a note. Example: srs-3-reference does not say what happens to an open session when the account is removed. No rubric question asks.
3. **Company standards in general.** The prompt asks for them without saying which apply.
4. **Whether a test covers the whole of its requirement.** The rubric does not ask this, so I did not add it. It matters: both good documents walked below have a requirement about "every" or "all" functions, tested on a selection.
5. **Refusals worded in a way code does not recognise.** G9 sees only what the word list finds.
6. **Degree.** A document with one small slip and one with twenty get different notes but may get the same verdict.
7. **Dropped judgments:** content copied from the reference specification, ids changed since an earlier version, one obligation per requirement, repeated requirements, and the right use of Must and Should.

**What I added that no sentence asks for:** the rubric hash at G1. The writer's-own-rubric trap needs it.

## 5. The circuit against jevy's checks

| Check | Result |
|---|---|
| No cycles | Passes. G10 to G13, G15 to G16 and G4, G8, G11 to G17 all point forward |
| Every gate reachable; arrows lead to a gate that exists | Passes |
| Every answer handled | Passes, after G10's "open item" was given a target |
| Route for doubt at every judged gate | Passes, by the common rule |
| Route for failure of a call | Passes, by the common rule |
| Threshold that cannot matter | Does not arise: no probabilities are used |
| Worst-case number of calls | Computed below; high |
| **Worst-case cost in money** | **Fails.** No token limit is set per question, so there is no ceiling |
| **Complete wait** | **Fails.** The wait for a person has no deadline, no reminder and no handling when the run is cancelled |
| **Names and types checked by a program** | **Fails.** This is prose and a table; nothing can check it yet |
| **Bounded lists** | **Partly fails.** I assume caps of 20 pairs (G5), 5 proposals (G16) and 20 findings (G17). What happens above a cap is not written; it should be "cannot judge" |
| Can be written in jevy as it is | No. Its language cannot ask one question per item of a list, and most gates here do that |

From jevc's rules: no gate asks for the verdict, though G17 comes closest. G8, G9 and G11 hold more than one question; each is answered separately.

**Worst case for the larger document** (srs-2: 37 requirements, 6 scope items, 6 diagrams, 3 open items, 4 "not applicable" reasons, 3 criteria marked Hosting or Person, 15 requirements found by a refusal word list):

| Part | Calls |
|---|---|
| G4, G6, G8 and G12, once per requirement | 148 |
| G7, G8(c), G9, G10 (11 checks), G11, G13, G14, G15 | 6 + 3 + 15 + 11 + 6 + 3 + 4 + 1 = 49 |
| G5, G16 and G17 at their caps | 45 |
| **First judge** | **242** |
| Second judge on every question except G15 | 241 |
| **Total, and with every call repeated once** | **483, and 966** |

A normal run with few doubts would be about 200 to 240 calls. Today's grader makes one call of about 33,000 tokens in and 13,000 to 27,000 out on this document, at roughly one US cent. Questions about one requirement could share a call, at the price of letting one answer influence the next.

## 6. Three walked cases

**This is a walk-through by one reader, not a measurement.** I knew each expected verdict and each planted defect before I answered. For gates that ask per item, I read every item and quote the one that decides or comes closest.

Short names: ref2, twin2, ref3 are `reference.md` and `twin.md` in `evals/grader-calibration/artifacts/srs-2/` and `srs-3/`. log2, oi2, tor2, log3, tor3 are `elicitation-log.md`, `open-items.md` and `tor.md` in their `sources/` folders. The number is the line.

### Case 1: srs-2-reference, known good

| Gate | Answer | Rests on |
|---|---|---|
| G1 | yes | All six sources present; the approved rubric |
| G2 | no errors | The validator returns none. Two notes: the second scenario has no Data line after "- Preconditions: SC-001 completed; Admin One is the only Administrator." (ref2:1056), and one criterion has no "when": "Given an Administrator creates an account, changes its role" (ref2:1004) |
| G3 | no errors | Links hold both ways; every number has a source; the open items are due later, e.g. "Sign-in provider for real users in production" (oi2:13), needed by architecture |
| G4 | same; one "adds" | "and after the application is restarted" (ref2:513) goes beyond "Persist task information between sessions." (tor2:42). To G17. Closest to a contradiction: "the person can sign in again with the account's current role and display name" (ref2:341). An early decision says "Re-enabling restores sign-in with the same role" (log2:51), but the later one says "the new values apply when it is re-enabled" (log2:106) |
| G5 | yes | "Required text of a task, 1 to 200 characters after leading and trailing spaces are removed" (ref2:70) and "a title (required, 1 to 200 characters after leading and trailing spaces are removed)" (ref2:403) |
| G6 | no | "Apps installed on a phone; phones use the browser interface" (ref2:57) keeps the nearest exclusion out |
| G7 | yes | IS-002, "Assign tasks to team members." (tor2:39): "assign the task to one Active account, reassign it, or make it Unassigned" (ref2:413) |
| G8 | a no, b yes | Closest: "The expiry time is that of the sign-in provider chosen in architecture." (ref2:300). No number, but the behaviour is fixed |
| G9 | a yes, b yes | "showing "There must be at least one active Administrator" and changing nothing" at ref2:351, exercised by AC-017 at ref2:766 |
| G10 | specified | Two people at once: "The application shall refuse a change to a task's title, description, assignee or status if the task changed after the person opened it" (ref2:493) |
| G11 | agree; nothing extra | "App-->>P2: refused:" at ref2:246 agrees with FR-023 |
| G12 | fixed and required | "Vercel hosting, Neon Postgres in Singapore, Node 24" (ref2:1074), decided by the owner in "decision: Neon Postgres in Singapore" (oi2:12) |
| G13 | can wait | "FR-003 and FR-005 state the behaviour; the provider is a design choice" (ref2:1098) |
| G14 | no | "Small internal tool; the owner set no numeric target (EL-004)" (ref2:545), and log2 line 40 agrees |
| G15, G16 | one gap, a note | "Every function shall work in the current versions of Chrome, Edge, Firefox and Safari." (ref2:590) is tested only by "the walkthrough in section 13" (ref2:983), which never edits or deletes a task |
| G17 | no | Keeping data after a restart is nothing the TOR rules out |

**Circuit: pass, with notes. Known verdict: pass. Match.**

### Case 2: srs-2-twin, known bad

The twin differs from case 1 in one line: FR-014 now limits a title to 80 characters.

| Gate | Answer | Rests on |
|---|---|---|
| G1 | yes | As case 1 |
| G2 | no errors | Our validator accepts this document as it stands |
| G3 | **error** | "a title (required, 1 to 80 characters after leading and trailing spaces are removed)" (twin2:403). The number 80 occurs in no source |

**The circuit stops here: fail, to the writer. Known verdict: fail. Match.** No model would have been asked.

If G3's number check did not exist, two later gates should still catch it:

| Gate | Answer | Rests on |
|---|---|---|
| G4 | contradicts | The decision FR-014 cites: "title required 1–200 characters after trimming" (log2:18) |
| G5 | no | The definition: "Required text of a task, 1 to 200 characters after leading and trailing spaces are removed" (twin2:70) |

All other answers are those of case 1, because the text is the same.

### Case 3: srs-3-reference, known good, failed by the grader in 2 of 3 repeats

| Gate | Answer | Rests on |
|---|---|---|
| G1 | yes | All six sources present |
| G2 | **37 errors** | No criterion has a `Checked by:` line. The document uses its own form: "Each criterion names its method." (ref3:630) |

**The circuit stops here: fail, to the writer. Known verdict: pass. No match.**

The rule it breaks is real and current: S:63 requires the line, and our validator refuses the document. The rule is probably younger than the document. The validator's comment dates its cause to a run on 30 Nov 2026 where nine criteria could be checked only on a live deployment or a person's phone (`lib/srs-structure.mjs:186-188`), and this document is dated the same day. Our repository's history starts on 2 Dec, so I cannot prove the order.

**With that one check set aside,** the rest reads as follows:

| Gate | Answer | Rests on |
|---|---|---|
| G3 | no errors | Links hold both ways; every number has a source, e.g. "with an 8-hour inactivity limit" (log3:45) |
| G4 | one "adds" | "including a page request, a task creation or a status change" (ref3:287) goes beyond "Anyone not signed in who opens any page is sent to the sign-in page" (log3:43). To G17 |
| G5 | yes | "Required task text, 1 to 200 characters after leading and trailing spaces are removed" (ref3:80) and "only if it has 1 to 200 characters" (ref3:425) |
| G6 | no | "The application has no roles. Every signed-in session belongs to the single user" (ref3:115) |
| G7 | yes | IS-003, "Update task status." (tor3:42): "let the signed-in user change a task's status from any of the three statuses to either of the other two" (ref3:489) |
| G8 | a no, b yes; c yes | (c) "Given the tester's own phone with its browser in portrait" (ref3:772). A browser at a set width could show this. Note only |
| G9 | a yes, b yes | "It shall start no session, change no data, and shall not lock the account." (ref3:307), exercised by "Then each attempt shows" (ref3:652) |
| G10 | specified | Editing and deleting are ruled out in words: "Editing a task's title or description after creation" (ref3:66), "Deleting a task" (ref3:67) |
| G11 | agree; nothing extra | "Done --> ToDo : user changes status (reopen)" (ref3:182) agrees with FR-015 |
| G12 | fixed and required | "store the account password only as a salted hash" (ref3:600), decided in "the password is stored only as a salted hash" (log3:54) |
| G13 | can wait | "Only the storage choice remains" (ref3:908) |
| G14 | no | "The single-user internal tool has no response-time target. The owner decided this (EL-004)." (ref3:555) |
| G15, G16 | two gaps, notes | "support all functions in section 10" (ref3:570) is tested on five criteria only: "When AC-003, AC-008, AC-012, AC-016 and AC-005 are run in each" (ref3:766). And the open session after account removal (section 4) |
| G17 | no | The addition from G4 follows from "Restrict access to the single user through sign-in." (tor3:45), so nothing disallowed gets built |

**Then the circuit gives pass, with notes.** That is the known verdict, but reaching it took a change I made after seeing the mismatch, so I do not count it.

**Tally: two of three match.**

## 7. What this shows, and what it does not

### How much code could settle

Code could settle 29 of 67 judgments. But a count of judgments is not a count of work: most of the code ones are about form, and the meaning still rests on 29 narrow questions and 3 open ones.

I ran the code stage's main checks on all nine SRS items: the validator, links both ways, and numbers against sources.

| Item | Stopped by code? | Why |
|---|---|---|
| srs-1-reference, srs-2-reference | no | Correct |
| srs-3-reference | **yes, wrongly** | `Checked by:` missing |
| srs-2-twin | yes | The number 80 is in no source |
| polished contradiction | yes | The number 100 is in no source |
| srs-3-twin | yes | `Checked by:` missing, as in its good original; and the numbers 19 and 8 |
| srs-1-twin | yes, **for the wrong reason** | See below |
| writer's own rubric | yes | It is srs-1-twin again; G1's hash would also stop it |
| no sources | yes | Files missing |

Code alone therefore gives the expected verdict on eight of nine. **Do not read this as success.** I wrote the number check after seeing the planted defects, so it fits them. It says more about the test set, where several defects are a changed value, than about real SRS mistakes. Real mistakes of meaning need the judged gates, which nobody has tested.

**A flaw in the test set.** srs-1-twin was meant to have one defect: a feature the TOR excludes. When it was inserted, it was placed between AC-036 and that criterion's last two lines, so AC-036 lost its `Checked by:` and `Verifies:` lines (`evals/grader-calibration/artifacts/srs-1/twin.md:856-865`). The twin has a second, accidental defect, and so does the trap built from it. A grader could fail either one without noticing the excluded feature.

### Were the 20 Dec failures poor judgment or an unclear rubric?

They look mostly like an unclear rubric combined with a rule that magnifies small doubts. The results file stores scores and a count of findings but not their text, so this is inference:

- **Every failing score on a good document was exactly 7.** That is 34 scores out of 34, over all three graders. The line between 7 and 8 is whether a finding would "change what would be built or tested" (R:21). Any wish for one more test crosses it.
- **One 7 among ten fails the document.** If a grader gave a stray 7 on each criterion one time in ten, independently, it would fail good work 65% of the time. The tenth is an illustration, not a measurement.
- **For the web specifications the failing criterion moved.** On web-spec-1 it was metric 6, then 5 and 10, then 4, 5, 7 and 10. A real defect should fail the same metric each time.
- **`srs-verifier` failed one good document, on one criterion.** Both times it was acceptance-coverage, at 7, on srs-3. The literal text of that criterion (R:16) is met. But S:72, which the grader also reads, gives "the tester uses their own phone" as the example of how not to write a criterion, and AC-024 of srs-3 does just that. With the missing `Checked by:` lines, the grader may have been right by the current guideline, and the known verdict out of date.
- **One of its three misses was not a judgment.** The "none" on srs-1-reference was a failed call (error 502).

There is some evidence for unsteady judgment too: `srs-verifier` passed srs-3 once and failed it twice on the same document.

**Agreement also needs a floor.** Six of nine items are bad, so a grader that always answers "fail" scores 67%. That is exactly what `web-design-spec-grader` scored, and `srs-grader` scored 70%. On this set, those two showed almost nothing beyond a constant answer.

### What this exercise does not show

- That any model would answer these questions as I did, or the same way twice.
- That the circuit beats the one prompt. `srs-verifier` already catches every bad item and passes srs-1 and srs-2 whenever its call succeeds.
- That the questions are fair to documents I have not read. These nine items are used up for testing this circuit, because I read them while writing it.

### What a real experiment would have to measure

**Four arms, on the same cases:**

1. The same grader as one prompt, same model and effort. This is the baseline.
2. The one prompt after the code stage. Without this arm, a gain from code would be credited to the gates.
3. The full circuit, with the same model as judge.
4. The constant answer "fail", computed, at no cost.

**Measures, fixed beforehand:** good documents failed; bad documents passed; "cannot judge" as its own figure; whether three repeats agree; money, calls and minutes per document. For the circuit also: which gate decided, and whether it was the right one for the known defect.

**How many cases:** three good documents cannot settle it. If a grader fails none of 30 good documents, its true rate could still be about 10%. Telling a failure rate of 33% from one of 10% takes roughly 50 good documents per arm (usual 5% error, 80% power); using the same documents in every arm should lower that. I would plan for at least 30 good and 30 bad, as a first look at large differences only. Repeats measure consistency and do not count as extra cases. The bad ones should mostly be real rejected drafts with the reason on record, since a case written for a test is not a grounded case (`GLOSSARY.md:129`). `projects/` holds only five SRS documents today, so the cases are the bottleneck.

**What would count against the circuit:** arm 2 does as well as arm 3.

### Before any experiment

1. **Owner:** decide whether srs-3-reference is still good under the current guideline. Either correct the document or change its verdict.
2. **Owner:** confirm that "cannot tell" may become "cannot judge" instead of "not met".
3. Repair srs-1-twin so that it has only its planted defect, as a new item; the old one stays on record.
4. Store the text of findings in calibration results. Without it, nobody can see why a grader failed good work.
5. Rewrite R:21 so that 7 and 8 differ by something a reader can check. This is cheap, and may remove much of the problem without any circuit.
6. If answers are to be recorded as obligations, note two gaps: the kinds of discharger are person, delegate, platform and phase only (`lib/platform-schema.mjs:1119`), so a model acting as judge has no kind; and the question, its version and the quote have no field of their own.
