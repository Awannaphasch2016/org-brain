# What SpaceX's published engineering documents can teach us about writing software requirements

Prepared 22 December 2026. Purpose: to propose a higher quality bar for the software requirements specifications (documents that state what a client's software must do) written by AI agents in Org Brain, and checked by a grader.

**The short answer.** Documents with SpaceX's "SPX-" numbers exist, but **I could not open any of them**. I read one SpaceX requirements document in full text: the *Rideshare Payload User's Guide*, version 11, which carries no SPX number. It is a real, binding set of requirements for customers who fly small satellites, so it is useful evidence. It is not evidence about SpaceX's internal SPX specifications.

**How sources are labelled**

- **Read**: I had the document's own text and checked the quotation against it.
- **Search extract**: a search tool reported wording or facts from the document, but I did not open it. Such wording may be paraphrased or cut. Check it before quoting it to anyone.
- **Not opened**: I know the document exists from another source, and say nothing about its content.

---

## 1. What I could and could not read

### SpaceX documents

| Document | Number | Status | What stands behind this row |
|---|---|---|---|
| [Rideshare Payload User's Guide, version 11, August 2026](https://storage.googleapis.com/rideshare-static/Rideshare_Payload_Users_Guide.pdf) | None printed in its text | **Read.** Text extracted from all 111 PDF pages; I read the scope, change log, separation, environments, design-factor, verification, waiver and definitions passages closely and searched the rest. Drawings not studied. | The document itself |
| [Supplier Manual, version 6.0](https://manuals.plus/m/77c2e225229c2ee2c849e435c00df797175b108a7a25fa40babe6fa2012b2879.pdf) | SPX-00007672 | **Search extract only** | A copy on a third-party site, not SpaceX's. Currency and authenticity unconfirmed. |
| [Quality Clause Attachment for Purchase Orders](https://device.report/m/42d8abfff444ca0c61cf6dd4291a1f01cdb2700301cfa7e4e1f2936787c8df26.pdf) | SPX-00000874 | **Search extract only** | Third-party copies. One search extract gives "Current Version 28.0"; another mentions a version 29.0 file. |
| C3-1 Dragon Interface Definition Document | SPX-00001047 | **Not opened; no public copy found** | Listed, by search extract, in NASA's [External Payloads Proposer's Guide, SSP 51071](https://essp.larc.nasa.gov/EVI-6/pdf_files/External-Payloads-Proposers-Guide-to-ISS-SSP-51071-Baseline.pdf), and as "Version 21, 14-Aug-2014" in an [ICE Cubes interface document](https://cdn.icecubesservice.com/uploads/2022/10/ICU-SA-RQ-004_1.8.0-ICE-Cubes-Facility-to-Experiment-Cube-IRD.pdf) |
| Dragon FRAM Payloads Interface Requirements Document (FRAM is a mounting mechanism for cargo carried outside the cabin) | SPX-00036031 | **Not opened; no public copy found** | Listed, by search extract, in NASA's [ISS Safety Requirements Document, SSP 51721](https://ntrs.nasa.gov/api/citations/20210009936/downloads/SSP%2051721-Baseline.pdf) |
| CRS Dragon 1 Pressurized Cargo Interface Requirements Document | SPX-00036832 | **Not opened; no public copy found** | Same NASA document, by search extract |
| Supplier request form; part approval process; special-process approval | SPX-00002691; SPX-00034901 and SPX-00034906; SPX-00022928 | **Not opened** | Numbers appeared in a search extract about the two supplier documents above. Titles are approximate. |
| [Falcon Payload User's Guide, May 2025](https://www.spacex.com/media/falcon-users-guide-2025-05-09.pdf) | Not known | **Not opened** | Appeared in search results |

### General sources on writing requirements

| Document | Status |
|---|---|
| [NASA Systems Engineering Handbook, appendices](https://www.nasa.gov/reference/system-engineering-handbook-appendix/) and its [Appendix C, "How to Write a Good Requirement"](https://www.nasa.gov/reference/appendix-c-how-to-write-a-good-requirement/) | **Search extract only** |
| [INCOSE Guide to Writing Requirements, version 4 summary sheet](https://www.incose.org/docs/default-source/working-groups/requirements-wg/guidetowritingrequirements/incose_rwg_gtwr_v4_summary_sheet.pdf?sfvrsn=73644bc7_2) (INCOSE is the International Council on Systems Engineering) | **Not opened.** Rules known through search extracts of secondary guides. |
| [ISO/IEC/IEEE 29148:2018](https://standards.ieee.org/standard/29148-2018.html), the international standard on requirements engineering | **Not opened.** Known through the two papers below and search extracts. |
| [Inthongsuk and others, "ImReq", November 2026](https://arxiv.org/pdf/2611.36969) | **Read in part**: its summary of the standard's nine characteristics |
| [Femmer and others, "Rapid quality assurance with Requirements Smells"](https://arxiv.org/pdf/1611.08847) | **Read in part**: abstract, definitions of the warning signs, results on what software can detect |

**Why so little could be opened.** The network settings of the session I worked in block the hosts that hold these files. Requests to `manuals.plus`, `device.report`, `essp.larc.nasa.gov`, `ntrs.nasa.gov`, `www.spacex.com` and `web.archive.org` were refused. This is a limit of access, not proof that the documents are unreadable. The two supplier documents and the NASA handbook should be readable from an ordinary connection.

---

## 2. How the documents write requirements

Unless marked otherwise, quotations in this section are from the [Rideshare Payload User's Guide](https://storage.googleapis.com/rideshare-static/Rideshare_Payload_Users_Guide.pdf) ("the Guide"), which I read. Section numbers are given so each can be found.

### 2.1 Precision

**A number, a unit and a boundary.** The strongest requirements leave nothing to interpret:

> "Payloads shall target a minimum separation velocity of 0.3 m/s and a maximum separation velocity of 1.0 m/s." (section 3.3.2)

> "Delay propulsive maneuvers until at least seven days after Payload separation." (section 3.3.4)

**The starting point of a measurement is stated.** The seven days run from "Payload separation", an event, not from a loose "launch".

**Words of obligation carry the force.** The text contains 250 uses of lower-case "shall", 24 of "must" and 16 of "should" (my count, by script). For tests the Guide separates two levels and explains both: "Advised" tests "are not required in order to fly", while "Tests that are 'Required' shall be completed by the Customer" (section 6.1).

**Worked examples follow a difficult rule.** After its load tables the Guide applies them, for example:

> "a 260 kg Payload mounted to circular interface pursuing a protoflight qualification strategy shall show that net CG acceleration reaches 6.3 g during test in the axial direction" (section 6.7.2)

**Where the Guide falls short of its own best.** These are useful as counter-examples:

- Two requirements share one sentence: payloads "shall have no elastic natural frequencies below 40 Hz and shall have a quality factor (Q) between Q = 10 and Q = 50" (section 4.1.1).
- One statement cannot be checked alone: mechanisms "shall be designed to minimize the tip-off rate" (section 3.3.2). The next sentence repairs part of it with a limit: "a maximum tip-off body rate of 5 deg/s".
- One leaves a gap for argument: evidence that a test unit is identical "to the maximum extent practical" (section 6.1).

### 2.2 Completeness

**What a requirement carries.** The Guide does not attach a standard set of fields to every requirement. Many design and verification sections do follow a repeated pattern:

1. *Purpose*: why the requirement exists.
2. *Requirement*: often with a table of values.
3. *Verification*: what the customer must do to show it is met.
4. *Success criteria*: sometimes in a table.

Section 6.7.1 shows the pattern well:

> "Purpose: To ensure that the payload's elastic natural frequencies do not couple with the Launch Vehicle."

> "Verification: Testing is REQUIRED to verify that the Payload's elastic natural frequencies are all above 40 Hz."

Its table then lists success criteria, including "< 10% shift in first mode frequency".

**Reasons are given beside unusual limits.** The seven-day delay is followed by its reason: it "allows adequate time for external cataloging of all Co-Payloads" (section 3.3.4).

**Applicability is explicit.** Section 1.2 says which spacecraft the document covers. Section 3.3.4 opens "All Payloads (including CubeSats) shall adhere".

**Exceptions are designed, not improvised.** Material exceptions use lettered "rationale codes" A to E, each with a stated condition (section 6.7.12). Departures from flight-like testing "MUST be approved by SpaceX", and "Rationale for the deviation shall be provided to SpaceX" (section 6.2).

**What is absent.** I found no identifier for each single requirement, no named parent requirement, and no "to be determined" or "to be resolved" marker. So the Guide shows nothing about how SpaceX tracks undecided items.

### 2.3 Consistency

**Defined terms.** Appendix J defines the capitalised terms. The Guide also fixes near-synonyms at the start: the spacecraft "are referred to as 'Payloads' throughout this document", and their parts are "Payload Constituents" (section 1.2).

**Numbering and cross-references.** Sections and tables are numbered, and requirements point forward to their checks: "See Section 6.7.1 for detailed verification requirements" (section 4.1.1). This links a requirement to its verification. It is not a trace up to a customer need.

**Order of precedence.** The definitions say which document wins: "The Interface Control Document shall supersede any interface requirements document" (Appendix J).

**Change control.** A change log lists every version since December 2019. For version 11 it names the affected sections and the kind of change, for example "Section 3.3.2: Added requirement on tip-off body rates". Versions 2 to 10 say only "Updated Release". I saw no revision marks beside changed lines in the extracted text.

**Limits on exceptions.** A granted deviation applies "only to the individual LSA unless otherwise specified" (section 1.1; LSA is the launch services agreement, the customer's contract).

**Where the Guide slips.**

- The cover says "August 2026", while the change log dates version 11 "July 2026".
- Obligation is expressed as "shall", "must", "MUST" and "REQUIRED" without a general rule separating them.

**From the numbered SPX documents (search extracts only).** The purchase-order attachment appears to give each clause a permanent identifier such as "SPXQC-41". Deleted clauses appear to stay in place with a note: "CLAUSE DELETED - Clause deleted as of Version 14.0" (reported for SPXQC-18). The history appears to say which version added a clause. If confirmed, this is a better model than the Guide, because an old reference never points to a different clause. Source: [third-party copy](https://device.report/m/42d8abfff444ca0c61cf6dd4291a1f01cdb2700301cfa7e4e1f2936787c8df26.pdf).

### 2.4 Verifiability

**The method is named, and weaker methods are ruled out.**

> "SpaceX does not allow the use of qualification-by-analysis, similarity, or qualification testing on lower levels of assembly as a standalone method of verification." (section 6.1)

Elsewhere either method is accepted, but at different strengths: for electromagnetic compatibility, "By test: 6 dB" or "By analysis: 12 dB" of margin (Table 6-1). A less direct method has to clear a higher bar.

**The conditions are part of the check.** Table 6-1 gives level, duration and which unit is tested.

**Evidence is a named deliverable.** The customer delivers a test approach before testing and a results summary afterwards. The summary "shall include all test-like-you-fly exceptions for approval by SpaceX" (section 6.4). The interface document sent for signature includes "a compliance matrix and status for all open deliverables" (Appendix G).

**A failed or changed check has a stated consequence.** Shifts in first mode frequency above 5% must be investigated (section 6.7.1). Disassembly outside the allowed list triggers a repeat vibration test (section 6.3).

---

## 3. Where each principle comes from

"Seen in the Guide" means seen in the SpaceX Rideshare guide, which has no SPX number. **No principle here was seen first-hand in an SPX-numbered document.**

| Principle | Seen in the Guide? | General source, and how I know it |
|---|---|---|
| Use "shall" for obligation; keep goals and facts apart from it | Yes, though mixed with "must" and "REQUIRED" | NASA Appendix C distinguishes "shall", "will" and "should" (search extract) |
| Name who must act, in active voice | Often ("Customer shall…") | NASA Appendix C; INCOSE rule R2 (search extracts) |
| One requirement per statement | Not consistently | NASA Appendix C; the standard's "Singular" characteristic ([ImReq](https://arxiv.org/pdf/2611.36969), Table I, read) |
| Numbers with units and limits | Yes, strongly | INCOSE rule R6 on units (search extract) |
| Avoid vague words and escape phrases | Not consistently | NASA Appendix C; INCOSE rule R7 on vague terms (search extracts); definitions in [Femmer](https://arxiv.org/pdf/1611.08847) (read) |
| Give the reason for a requirement | Yes, for many sections | NASA Appendix C (search extract) |
| Trace each requirement to a parent | No | NASA handbook and INCOSE attributes (search extracts) |
| Give each requirement a unique identifier | No; sections only | NASA handbook, Table 4.2-2 (search extract); possibly SPX-00000874 (search extract) |
| Track undecided items with owner and deadline | No | NASA Appendix C (search extract): prefer a best estimate marked "to be resolved", with its rationale, what will settle it, who is responsible and by when |
| Name a verification method and success criteria | Yes, strongly | The standard's "Verifiable" characteristic: confirmed by inspection, analysis, demonstration or test (ImReq, Table I, read) |
| Keep an evidence or compliance matrix | Yes, named as a deliverable | NASA Appendix D (search extract) |
| Define terms once | Yes | INCOSE and the standard probably cover this; I did not confirm where |
| Log changes by section | Yes, for the latest version | SPX-00000874 appears to do it by clause (search extract) |
| Control exceptions explicitly | Yes, strongly | The Guide is my only source |

The standard's nine characteristics of a single requirement, as listed in ImReq, are: appropriate, complete, conforming, correct, feasible, necessary, singular, unambiguous and verifiable. The paper says six can be judged from the statement itself, and that **correct, feasible and necessary** need project information. That split supports the division of labour below.

**A caution on word lists.** Femmer and others tested automatic detection of warning signs in requirements. Average precision was 59% and average recall 82%, "with high variation". So on average about four in ten warnings were false alarms. Word-list findings should prompt a closer look, not fail a document by themselves. The authors present detection as "a supplement to reviews".

---

## 4. Proposed quality criteria

The assignment to code, judgment or human is **my proposal**, not something the sources prescribe. It assumes a Markdown document with numbered requirements, each with acceptance criteria.

- **Code**: a script can decide it.
- **Yes-or-no judgment**: a reviewer or AI model answers one question about one quoted passage.
- **Human**: needs knowledge of the client or authority to decide.

| # | Criterion | Checked by | Rests on |
|---|---|---|---|
| 1 | Every requirement has a unique identifier. Identifiers are never reused; a removed requirement keeps its number and is marked deleted. | **Code** (reuse check needs the previous version) | NASA Table 4.2-2; SPX-00000874 (both search extracts) |
| 2 | Every requirement has all agreed fields filled in: statement, reason, source, applicability, verification method, acceptance criteria. | **Code** (presence only) | The Guide's Purpose / Verification pattern; NASA (search extract) |
| 3 | Each requirement statement uses one agreed word of obligation, such as "shall". Goals and background do not use it. | **Code** | NASA Appendix C (search extract); the Guide shows the cost of mixing words |
| 4 | Every reference to a requirement, section, table or defined term points to something that exists. | **Code** | Cross-references in the Guide; "incomplete references" in Femmer |
| 5 | Every requirement names a source (a client statement or higher requirement), and every listed client need is covered by at least one requirement. | **Code** (links exist) | NASA and INCOSE (search extracts); absent from the Guide |
| 6 | Every undecided item is marked in one fixed form with a best estimate, what will settle it, an owner and a date, and appears in one list. | **Code** | NASA Appendix C (search extract) |
| 7 | The change log's latest version and date match the cover, and every requirement changed since the last version is listed with the reason. | **Code** (needs the previous version) | The Guide's version 11 log, and its mismatched dates |
| 8 | Every number has a unit, a limit (at least, at most, or a range) and, for a duration, a starting event. | **Code** finds numbers without units; **yes-or-no judgment** for the rest: "Does this passage state the limit and what it is measured from?" | The Guide, sections 3.3.2 and 3.3.4; INCOSE R6 (search extract) |
| 9 | No vague or escape wording ("as appropriate", "minimize", "user-friendly") without a measurable limit. | **Code** flags words; **yes-or-no judgment** decides: "Could two testers disagree about whether this is met?" | NASA and INCOSE (search extracts); Femmer; the Guide's counter-examples |
| 10 | Each statement holds exactly one requirement. | **Yes-or-no judgment**: "Could one part of this statement pass while another part fails?" | "Singular" in the standard (via ImReq); counter-example in section 4.1.1 of the Guide |
| 11 | The acceptance criteria test the whole requirement, including its conditions, and state a pass result. | **Yes-or-no judgment**: "If all these criteria pass, is the quoted requirement fully met?" | The Guide, section 6.7.1 and Table 6-1 |
| 12 | The verification method suits the claim. An indirect method (analysis, inspection) is justified where a direct test is possible. | **Yes-or-no judgment**: "Would this method show a failure if the requirement were not met?" | The Guide, section 6.1 and Table 6-1 |
| 13 | The reason explains why the requirement or limit exists and does not merely repeat it. | **Yes-or-no judgment**: "Does this reason add a cause or consequence not in the requirement?" | The Guide, section 3.3.4; NASA Appendix C (search extract) |
| 14 | Terms keep one meaning, and no two requirements conflict. | **Code** finds undefined or unused terms; **yes-or-no judgment** on pairs that share a term: "Can both be satisfied at once?" | The Guide, Appendix J and section 1.2 |
| 15 | The requirements are the right ones: they reflect the client's need, are necessary and can be built within budget and time. Every exception is approved by a named person. | **Human** | "Correct", "Necessary" and "Feasible" in the standard (via ImReq); exception rules in the Guide, sections 1.1 and 6.2 |

**Suggested order of adoption.** Start with 1 to 7. They have clear answers and make the later judgments easier. Then add 10 to 12, which bear most directly on whether software can be tested against the document. Treat 9 as a warning at first, because of the false-alarm rate above. Keep 15 as an explicit human sign-off; a high score on the other fourteen does not show that the client's need was understood.

**What not to copy.** The Guide is a contract attachment for many customers and one fixed service. Its legal definitions, length and sole-discretion clauses do not suit a specification for one client's software.

---

## 5. What I am unsure of

1. **Whether SPX specifications look like the Guide.** I read none, so I cannot say how SpaceX words, traces or verifies requirements internally. "SpaceX's published customer requirements do this" is supported. "SpaceX's SPX specifications do this" is not.
2. **The two supplier documents.** Facts about SPX-00007672 and SPX-00000874 rest on search extracts of unofficial copies. They are also supplier quality rules, not engineering specifications.
3. **Exact wording from NASA, INCOSE and the standard.** I give no quotation marks to these because I did not open them. INCOSE rule numbers differ between versions, and secondary guides disagreed on several. I cite only R2, R6 and R7, and those still need checking against version 4.
4. **The standard at second hand.** The nine characteristics come from the ImReq authors' summary. Their paper is a preprint; I do not know whether it has been peer reviewed.
5. **My counts and absences in the Guide.** They come from extracted text. Words inside drawings are not counted, and marks such as bars beside changed lines could have been lost.
6. **The detection figures.** Femmer's results come from a particular tool and set of documents. They may not carry over to AI-written specifications or to newer methods.
7. **The criteria themselves.** They have not been tried on a real Org Brain specification. A sensible test is to run them on a few documents a person has already judged good or poor and see whether the results agree.

**To close the main gap:** open SPX-00007672, SPX-00000874 and NASA's Appendix C from a connection that allows those sites, then confirm every row marked "search extract".

---

## Read by Ivy against our own rules, 23 Dec 2026

Her finding first: none of the fifteen criteria rests on an SPX-numbered document. They rest on the one SpaceX guide that was read and on extracts of NASA's and INCOSE's guides. Four are already in our rules under other names, three mostly. She would take four into the grader's yes-or-no questions now, treat two as a note and not a fail, and two need the primary source and the owner first, one of them because it contradicts a rule we already decided. Her message, unchanged:

```
Ivy on 2142, part 2 of 2: SPX-STUDY.md, its fifteen criteria against knowledge/guidelines on main. It is honest that no SPX document was read. In fact none of the fifteen rests on one: they rest on the Rideshare Guide (read) and on extracts of NASA and INCOSE. So the SPX label adds nothing, and its absence costs nothing either.

ALREADY IN OUR RULES, under other names:
1 ids: requirement-quality.md:9, :17; srs-structure.md:36 ('Withdrawn')
5 source and coverage: rubric tor-coverage and traceability (:12, :17), checked by code
14 one meaning, no conflict: rubric :14; requirement-quality.md:17; the section 4 terms table
15 the right requirements, exceptions approved: the person's gate, and precedence-and-conflicts.md (a person approves an elaboration)
Mostly in: 2 fields (srs-structure.md:52-60 has category, source, priority, verification, status; reason and applicability are new); 4 references (code checks the ids; terms are new); 7 version register (srs-structure.md:29-37; the cover-date match is new and cheap)

TAKE NOW, into the Jev questions; they rest on the Guide, which was read:
11 'If all these criteria pass, is the quoted requirement fully met?' The strongest of the fifteen. The first circuit lists it as not captured (section 4, point 4): two good documents test 'every' or 'all' on a selection. New gate G18, blocking.
8 'Does this passage state its limit, and what a duration is measured from?' Code finds numbers without units first.
12 'Would this method show a failure if the requirement were not met?' Sharpens my G8c.
3 One word of obligation: code, cheap; srs-structure.md:47 already writes 'shall'.

TAKE AS A NOTE, NOT A FAIL:
9 vague words: code flags, then my G8a ('two builders, visibly different') decides. Femmer's 59% precision is the reason not to fail on the word list.
10 one requirement per statement: the first circuit dropped 'atomic' (judgment 38) because splitting changes nothing built. 11 catches the harm that matters, a test passing half a requirement, so 10 adds little.

NEEDS THE PRIMARY SOURCE, AND THE OWNER, FIRST:
6 undecided items with 'a best estimate'. That contradicts srs-structure.md:81 and :94: 'Do not invent a threshold: raise an open item.' The study's only source is an extract of NASA Appendix C. Read it, then put the choice to the owner. Ours is the stricter rule and was decided.
13 the reason field: only if he wants a reason on every requirement, which the bar he asked for may mean. Ask; do not take it from an extract.

PROPOSED TEST (the study's own point 7): run 8, 11 and 12 as Jev questions on our nine calibration items, where all three of us have now marked good and bad. If 11 does not separate them, it is not worth a rule. That fits inside the run I planned, once there is a key.
```

