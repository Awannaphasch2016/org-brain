# Settled sheet: delegation of authority, and withdrawing a rule (r3-speaks-for-and-rule-withdrawal)

Made from two files only: the dossier and its verification. No source was opened again. Short names used below:

- **L** = Lampson, Abadi, Burrows, Wobber 1992. **ABLP** = Abadi, Burrows, Lampson, Plotkin, "A Calculus for Access Control in Distributed Systems". **GR** = Governatori and Rotolo 2010. **K** = King 2016. **A** = Artikis 2010. **OG** = Olivieri and others 2022. **RP** = Governatori and others, "Revision of Defeasible Logic Preferences". **G** = Garg 2009. **HC** = Hirsch and Clarkson 2013. **AR** = Arden 2017. **DM** = de Martim 2026.
- Signs: `A says s` = the statement s is attributed to A. `A ⇒ B` = "A speaks for B". `A|B` = "A quoting B". `⊃` = "implies". `∧` = "and". `≡` = "holds exactly when".
- A **principal** is anything that can be said to say something: a person, machine, role, group, key, or a compound of these. An **access list** (ACL) states who may do what to an object. A **defeasible** logic is one whose conclusions can be defeated by a stronger rule or new facts (this gloss is not from the dossiers).

Three things to know first:

1. **GR was read by neither reader.** What is said of it here is other authors' report. The question "what does GR say happens to conclusions already drawn?" is **not answered**.
2. **ABLP was reached by the second reader only**, as machine-read text whose formulas are damaged. It changes several conclusions, and nobody has checked that reading.
3. **The wording of the 16 key claims is in neither file.** The verification gives ids, verdicts and evidence. The statements below are built from that evidence and from the matching dossier passage. A "was:" line gives the first reader's claim as the evidence shows it, not a quotation.

## Sources

"Second" always means a partial re-reading. Page numbers are printed ones unless "PDF" is written.

| Source | Where | Final reading status | Used for |
|---|---|---|---|
| **L**: B. Lampson, M. Abadi, M. Burrows, E. Wobber, "Authentication in Distributed Systems: Theory and Practice", ACM Trans. Computer Systems 10(4), 1992 | `https://www.microsoft.com/en-us/research/wp-content/uploads/2016/02/acrobat-11.pdf` (own numbering, 46 pp.) | READ WHOLE by first (figures only as extracted text). IN PART by second: pp. 6-10, 22, 30-31, 38-45 whole; parts of pp. 20-21, 32, 37; word searches of the whole | Speaks for, `says`, hand-off, delegation, proof as audit record, lifetimes |
| **ABLP**: Abadi, Burrows, Lampson, Plotkin, report version, DEC Systems Research Center Report 70, 28 Feb. 1991, revised 28 Aug. 1991 | Text: `https://archive.org/stream/bitsavers_dectechrep_303601/SRC-RR-70_djvu.txt`. PDF refused (`dn790003.ca.archive.org`) | NOT REACHED by first. READ IN PART by second only: overview, sections 3.2-3.4, 5.1, 5.2, 6.1, opening of 6.2, glossary. **Check formulas against the PDF before copying any** | The fuller theory behind L: `controls`, the weaker relation, objection to general hand-off, limits of the calculus |
| **GR**: G. Governatori, A. Rotolo, "Changing Legal Systems: Legal Abrogations and Annulments in Defeasible Logic", Logic Journal of the IGPL 18(1), 2010, pp. 157-194 | `https://www.governatori.net` (certificate ended 2 July 2024); `core.ac.uk`, `cris.unibo.it`, `web.archive.org` refused | NOT REACHED by either | Known only through K, A, RP, OG |
| **K**: T. C. King, "Governing Governance", doctoral thesis, TU Delft, 2016 | arXiv 1704.06654, 238 PDF pp. | READ IN PART. First: pp. 131-132, 136-140, 142-143 (parts), 148-154, 175. Second: pp. 131 (end), 132, 137-138, 140, 149-154, 171, 175 | Rule change as an event; versions; report of GR |
| **A**: A. Artikis, "A Formal Specification of Dynamic Protocols for Open Agent Systems", 2010 | arXiv 1005.4815 | READ IN PART. First: abstract, p. 28 passage, refs 40-42. Second: p. 28 passage, refs 40-42 | Report of three earlier papers by GR's group |
| **OG**: F. Olivieri, G. Governatori, M. Cristani, A. Rotolo, A. Sattar, "Deontic Meta-Rules", 2022 (two authors shared with GR) | arXiv 2209.12655 v1 | READ IN PART by both: norm change in the introduction, Example 4, p. 23 passage | Meaning of a negated rule; an annulment written as a rule |
| **RP**: G. Governatori, F. Olivieri, S. Scannapieco, M. Cristani, "Revision of Defeasible Logic Preferences" (one author shared with GR) | arXiv 1206.5833 | READ IN PART by both: the paragraph on GR only | Report of GR on belief revision |
| **G**: D. Garg, "Proof Theory for Authorization Logic and its Application to a Practical File System", doctoral thesis, Carnegie Mellon, CMU-CS-09-168, 2009 | `https://www.cs.cmu.edu/~rwh/students/garg.pdf`, 306 PDF pp. | READ IN PART. First: pp. 6-10 (parts), 30-32, 69-71, 74, 94-95, 98-99, 111-112, 124-129, 206-207. Second: pp. 7, 30-32, 94, 98, 111-112, 125-130, 207 | Kinds of delegation; proof early and conditions late; withdrawal |
| **HC**: A. K. Hirsch, M. R. Clarkson, "Belief Semantics of Authorization Logic", 2013 | arXiv 1302.2123 v3, 12 pp. | READ IN PART. First: abstract, sections 1, 2 (parts), 3.2-3.3, 5.2. Second: 3.2, opening of 3.3. **Section 5.2, on two meanings of `says`, was read by first only** | Criticism of speaks for; two meanings of `says` |
| **AR**: O. Arden, "Flow-Limited Authorization", doctoral thesis, Cornell, 2017 | `https://www.cs.cornell.edu/andru/papers/FLA_OwenArden.pdf` | READ IN PART. First: abstract, opening of ch. 2, 2.1 (opening), 2.2. Second: pp. 14-16 | Late revocation messages; access that outlives withdrawal |
| **DM**: H. de Martim, "Modeling the Diachronic Evolution of Legal Norms", 2026 | arXiv 2506.07853 v5 | READ IN PART by both: the paragraph on two kinds of time, p. 5 | A competing count of dates on a norm |
| Governatori and Rotolo, "Changing legal systems: Abrogation and annulment", Part I, 2008 | Among A's references 40-42; no address given | NOT REACHED; known through A | Subject of A's report |
| The same, Part II, "Temporalised defeasible logic", 2008 | A's reference 41; no address given | NOT REACHED; known through A and search listings | Same; named as further reading |
| A 2007 paper by the same group (title not given) | Among A's references 40-42 | NOT REACHED; known through A | Same |
| K's reference [100] (title not given) | Cited in K p. 153 beside GR | NOT REACHED; known through K | K's report on rule-change operations |
| Schneider, Walsh, Sirer, Nexus Authorization Logic | HC's reference 42; no address given | NOT REACHED; named as further reading | Restricted delegation. HC also quotes "Schneider and others" on constructive proof; whether from this work is not said |
| Abadi, "Variations in Access Control Logic" | HC's reference 3; no address given | NOT REACHED; named as further reading | Effect of stronger axioms for `says` |
| Burrows, Abadi, Needham, the earlier logic of authentication | Named in L p. 7 | NOT REACHED; known through L | L's contrast: that logic treats secrecy and timeliness, L does not |
| CDD, an authorization logic | Named in HC section 5.2 | NOT REACHED; known through HC | Holder of the second meaning of `says` |
| SecPAL, a policy language | Named in G p. 32 | NOT REACHED; known through G | Limits the length of delegation chains "to a limited extent" |
| AGM, the standard theory of belief change | Named in RP | NOT REACHED; known through RP | What GR is reported to argue against |

## Claims as they stand

Totals: 16 claims; 11 CONFIRMED (C13, C14 and C15 only as second-hand reports), 5 CORRECTED, 0 NOT FOUND, 0 COULD NOT CHECK. No claim concerns the owner's repositories, so no standing is given; the dossier says they were "not checked".

**C1. CONFIRMED.** "Speaks for" is defined by `(A ⇒ B) ≡ (A = A ∧ B)`: A speaks for B exactly when A is the same principal as "A and B together". The familiar reading, "if A says s, then B says s", is a theorem that follows from the definition. It is not the definition. L adds that a "weaker, qualified version" is possible.
Source: L p. 8 (P7, P8); the same definition in ABLP p. 5. Mark: the sources' own claim (a definition). ABLP makes the two readings two separate relations; see S1.

**C2. CORRECTED.** Lampson and others say that the *intuitive* meaning of `A says s` "is not quite that A has uttered the statement s, since in fact A may not be present and may never have seen s"; rather, "we can proceed as though A has uttered s". So the formula does not guarantee an utterance. It does not deny one either: A may well have uttered s. ABLP's glossary reads "A says s: A makes the statement s."
was: a flat denial, that `A says s` does not mean A uttered s.
Source: L p. 8; ABLP p. 40. Mark: the source's own claim.

**C3. CONFIRMED.** L takes as an axiom that if A says "B speaks for A", then B speaks for A: `(A says (B ⇒ A)) ⊃ (B ⇒ A)`, the hand-off axiom. In a footnote it says it is preferable to assume only some instances, because "the general axiom is too powerful, for example when A represents a group", and that with a qualified form of `⇒` the conclusion "may be more acceptable".
Source: L p. 9, P10 and footnote 5. Mark: the source's own claim; disputed in its field. L adopts it for simplicity; ABLP declines it (S2); HC treats hand-off as something to "optionally support" (HC 3.2).

**C4. CORRECTED.** `B for A` is the compound principal "B acting on behalf of A". In L's main scheme it takes two acts, a grant by A and an acceptance by B, because "both must consent". The same page gives a second scheme with one grant and no separate acceptance: A says that `B|A` speaks for `D|A`, where D is an imagined delegation server, and B quotes A when it wants to act. L calls it "simpler but less explicit". ABLP uses the one-grant form as its encoding. So a separate acceptance is a design choice, not part of what `B for A` is. What stays constant is that B must quote A when it acts.
was: delegation needs two acts, a grant and an acceptance, as part of what it is.
Source: L p. 31, formulas 1 and 2, and footnote 25; ABLP p. 25. Mark: the schemes are the sources' own; "what stays constant" is a reader's reading.

**C5. CONFIRMED.** L's theory yields a formal proof for an access decision, and that proof can be written into the audit trail as "a complete account of what access was granted and why". Limit: the proof explains *grants*. The monitor refuses when it finds that no such proof exists, so a refusal has no proof of this kind, although the paper says "every access control decision".
Source: L p. 43 (section 9.1), p. 41. Mark: the source's own claim; the limit is a reader's reading of p. 41.

**C6. CONFIRMED.** Time is not in L's formal theory. "Secrecy and timeliness ... neither appears in our theory", and lifetimes get "an informal treatment". L sketches how time could be added, with a statement form "s until t" and changed rules, and declines to do it.
Source: L pp. 7, 10. Mark: the source's own claim.

**C7. CORRECTED.** L limits the use of outdated rights by several means. (1) Premises have short lifetimes, typically about 30 minutes, and are refreshed. (2) For *rapid* withdrawal an online agent must countersign: a long-lived certificate also needs a short-lived countersignature. (3) At logout the workstation "forgets" the login session key, so the user's delegation can no longer be refreshed. (4) It describes a "black-list" of withdrawn keys. L does not discuss, as a problem, the interval between the access decision and the act; the second reader found nothing contrary in the parts re-read or by word search. It does discuss the interval between a withdrawal and its effect.
was: L deals with withdrawal by short lifetimes and refreshing, as if that were its means, and does not discuss the interval between decision and effect. (The second half stands.)
Source: L pp. 20 (section 5.1), 31-32 (section 7.1), 38, 44. Mark: the source's own claim; the silence on decision and act is a reader's finding.

**C8. CONFIRMED.** Delegation is not one relation. G discusses four kinds: **limited** (k' may settle a stated matter, and k keeps its own authority), **exclusive** (the delegator itself has none), **full** (everything k' says counts as said by k), and **bounded** (the receiver may not delegate further). G says there are "several different kinds", of which it discusses four. Speaks for is "a related formula ... with similar effects" to full delegation, not the same thing.
Source: G pp. 31-32. Mark: the source's own claim.

**C9. CORRECTED.** G argues that "do not delegate this further" cannot be expressed within the logic under **two** assumptions together: principals are unconstrained in the policies they create by signing certificates, **and** any correct proof is accepted. It can then be enforced outside the logic, by restricting what may be signed or which proofs are accepted. G does not say every logic must fail. A logic that counts the length of a chain of delegations "would be more aligned" to its approach; SecPAL does this "to a limited extent"; G knows of no satisfactory treatment.
was: a ban on further delegation cannot be expressed in such a logic if any correct proof is accepted (only one of the two assumptions named).
Source: G p. 32. Mark: the source's own claim, an argument under stated assumptions.

**C10. CONFIRMED.** In G's file system the proof is checked early. Conditions on time and system state, which may change before use, are written into a signed token and checked every time the token is used. The two-part check is proved to give the same answer as a single check at the time of access. Limit: the theorems assume that the policy rules in effect when the proof was checked "are also in effect at the time of access". They cover change of state and time, not withdrawal of a rule.
Source: G pp. 111-112, 125-126 (Theorems 5.11, 5.12), 128. Mark: the source's own claim, proved there. G reports the system as implemented and measured (pp. 9-10); neither reader reports seeing code.

**C11. CONFIRMED.** To handle withdrawal, G proposes that the token also carry the list of policy rules the proof used, and that the late check refuse if any is on the revocation list. The proof that this is sound (Theorem 5.16) assumes that the revocation list at the back end is current. It is "not supported in the current implementation".
Source: G pp. 128-129. Mark: the source's own claim; proposed, proved under an assumption, not built.

**C12. CORRECTED.** G remarks that "although revocation cannot be represented in a logic (a priori, in a logic the hypotheses are assumed to hold), it is nonetheless important in practice". This is a remark in a motivation section about authorization logics with fixed hypotheses. It is not a proved result, and "a priori" qualifies it.
was: withdrawal cannot be represented in a logic, without "a priori".
Source: G p. 7. Mark: **disputed**. Against it, OG section 1 says variants of Defeasible Logic have been proposed "to incorporate meta-rules to describe the logical behaviour of norm changes", citing GR. A meta-rule is a rule about rules.

**C13. CONFIRMED, second hand.** K reports that GR's operations include "complete rule removal (annulment)" and "removing immediate rule effects (abrogation)". K gives one clause each, not definitions, and does not say what happens to conclusions already drawn.
Source: K p. 153, on GR. Mark: K's report, not GR's words.

**C14. CONFIRMED, second hand.** K reports that central to GR's proposal is "the idea of a legal system being versioned and having two timelines: the versioning timeline and the timeline of the legal system's evolution". The two time lines belong to the *legal system*, not to a single rule.
Source: K p. 132 (GR named on p. 131). Mark: K's report, not GR's words.

**C15. CONFIRMED, second hand.** A reports that three earlier papers by the same group (two of 2008, one of 2007) formalised operations "according to which norms are removed with all their effects", and others in which norms are removed "but all or some of their effects propagate if obtained before the modification". A does not say which is annulment and which abrogation, and is not speaking of the 2010 paper.
Source: A p. 28, references 40-42. Mark: A's report.

**C16. CONFIRMED.** In K, a backdated rule change does not alter the past of the old version. The institution moves to a new version in which the rule is active from the earlier date, "potentially" evolving differently from then onwards.
Source: K p. 138, given as an example of a general rule. Mark: the source's own claim; formal definitions and hand-worked cases, no implementation of that chapter (K p. 154).

## Added by the second reader

Every item here: **second reader only, not checked by anyone.** ABLP items also rest on damaged machine-read text.

**From the points under "missed"**

- **S1. Two relations, not one.** ABLP introduces a weaker relation, written `A -> B`: for every s, if A says s then B says s. It is "weaker than" `⇒`, yet "suffices in many of the situations where we currently use" `⇒`. ABLP leaves it out "for the sake of minimality". The second reader's reading: the everyday gloss and the definition are two relations by the authors' own word, and merging them would be false. (ABLP p. 11.) This answers the dossier's open question 2.
- **S2. ABLP declines the general hand-off axiom that L adopts.** As a general axiom it "does not seem well founded in general": if A is a group, any member of A could add members. The two papers share three authors. (ABLP p. 14.)
- **S3. `controls` is missing from the candidate primitives.** `A controls s` abbreviates `(A says s) ⊃ s`: A is trusted on the truth of s. It means being trusted *on a particular matter*, and gives limited authority a place that speaks for alone does not. (ABLP p. 5.)
- **S4. Logic does not fix the meaning of delegation.** "The meaning of delegation is a matter of policy or convention" (ABLP p. 24); it is "a fairly ill-defined term" (p. 18). The second reader calls this the strongest sourced objection to making any one delegation operator a foundation.
- **S5. `B for A` does not prove that a delegation took place.** It "is always defined, even if A has not delegated to B". By a "somewhat surprising theorem", when `B|A` and `C for A` both say something, `B for A` says it too. So B can appear as A's delegate on the strength of a grant to C. (ABLP p. 25.)
- **S6. The calculus has no general decision procedure.** The set of valid formulas is not recursive: no procedure settles every case (ABLP p. 29). The axioms are sound but "not complete" (pp. 12-13). Only restricted forms are decidable.
- **S7. *Valid* is not *usable*.** ABLP's logic also leaves out timestamps and lifetimes (p. 6). A long-lived certificate may outlast the user's session; if the node forgets its key, the certificate "remains valid, but becomes useless" (p. 27). The distinction is drawn by the second reader.
- **S8. A third way to change a rule: derogation**, an exception that limits a rule without removing it. K says the work it describes has norms that "derogate, abrogate and annul". (K p. 132.)
- **S9. An annulment written as a rule, in a paper by GR's two authors and others.** In OG Example 4 a court "states its annulment. This means that such a norm no longer exists in the system"; the conclusion of the example is the negation of a rule. It carries no time, so it does not separate "from now on" from "never". OG also says a negated rule may mean "not in the system" or "has been removed". (OG Example 4, p. 23.)
- **S10. Forbidding a rule is different from its absence.** OG separates "it is forbidden to have rule α" from "α is not in the system" (p. 23). K's chapter has "no specific representation for deontic positions", that is, for duties and prohibitions (p. 138). K's machinery gives validity of change, not duties about change.
- **S11. No source joins the two halves.** None read treats withdrawal of a delegation and withdrawal of a norm as one thing. The dossier's single record for both is its own proposal and needs its own test.

**From the corrections of overreach**

- **S12. In ABLP, permission is a step to belief.** An access list "is a list of assertions of the form A controls s" (p. 5); on a match "C believes r --- access is granted" (p. 21). Permission is the step from `A says s` to `s`, by a stated assumption of trust.
- **S13. Withdrawal inside a logic is a live programme.** As K, OG and RP report it, GR's work represents withdrawal inside a defeasible logic by rules about rules. K too makes a rule change an event that rules generate.
- **S14. K can state a weak ban on backdated change**: "a lack of retroactive rule-modifying counts-as rules". What it cannot block is the later introduction of a rule that allows it. (K p. 154.)
- **S15. G's full delegation has the form of ABLP's weaker relation** (S1), not of `⇒`. (G pp. 31-32; ABLP p. 11.)

## Not to be relied on

**Wrong or too strong, by the verification**

1. "`says` is not a record of an utterance", as a flat denial. Use C2.
2. "Delegation needs two acts", as a general truth, and the candidate "`B for A`, made by two acts" as if required. Use C4. Nor is the *name* `B for A` a record of who granted what (S5).
3. That after a withdrawal L allows an old right to be used for up to its remaining lifetime. It leaves out the online countersigner (C7).
4. "Bounded delegation cannot be had inside such a logic if any correct proof is accepted", and "why the ban must sit outside the proof system". One assumption is missing and "must" is too strong. Use C9.
5. "Withdrawal is not a logical step", as a finding. It rests on one bracketed remark in G and on K's method, and is disputed (C12, S13).
6. "Speaks for is 'full delegation'" and "full, which is speaks for". G says related, "with similar effects" (C8).
7. "Permission comes from a list on the object, not from the truth of the statement", as L's theory. Contradicted by the fuller statement of that theory (S12).
8. "Quick withdrawal is hard in principle", attributed to AR. AR says answers on timing "are complicated in distributed environments where revocation messages may not be immediately disseminated" (p. 14), nothing about principle.
9. That ordinary belief revision is "not suitable" here, without a hedge. RP says "**typically** ... not suitable", and is reporting GR.
10. That K's formalism cannot state a full ban on backdated change, standing alone. Use S14.
11. "The paper itself warns against" full speaks for as the ordinary way to delegate. L p. 38 advises handing off an authority only to someone trusted as much as yourself. Hand-off is the system's normal mechanism for keys, channels and processes.
12. "ABLP: not reached", and every place where the dossier treats its content as unknown.

**The first reader's own argument; not to be cited as a source's**

13. The table of annulment and abrogation. It joins K's two names to A's two descriptions, about different papers. **It must not be cited as GR's view.**
14. The three-way split of "says", "is true" and "may be acted on". It may be kept only as our own proposal, argued against ABLP.
15. One record, "this conclusion rests on these rules and these statements, by these principals", serving attribution, late checking and withdrawal (S11).
16. That *attributed to A* and *A is answerable for* must be kept apart. The argument is the reader's; the part taken from the source is only that no axiom of L speaks of responsibility, blame or duty.
17. Three candidate designs whose restriction or split is the reader's: speaks for kept to identity links only; withdrawal with one of three stated reaches; recorder and recording time added to K's event. The three reaches also leave out derogation (S8).
18. The list of primitives (principal, `says`, effective time) and of derived notions. It was drawn up without ABLP and without `controls` (S3).
19. That the different counts of time lines "do not contradict each other", and the three dates "recorded, in force from, facts reached" as the useful list.
20. "Speaks for passes on the power to pass it on". Derived by the reader from L's P11, not stated by L.

**Found while settling, from the two files alone; checked by neither reader**

21. "L never infers `s` from `A says s`" and "`A says s` never yields `s`" conflict with the dossier's own note that the hand-off axiom P10 does exactly this for the one statement `B ⇒ A`. The safe form: among L's listed axioms, P10 is the only step from what a principal says to an unattributed fact.
22. Item 20 rests on P11, which the dossier lists as a theorem. If it needs P10, onward passing would not be automatic where P10 is declined, as in ABLP. Neither file settles this.

**Read by one reader only, with no verdict.** Quotations matched mechanically, but nobody re-judged the sentences built on them: K's claims that past changes can be unravelled (p. 137, case 6.4.5), that self-defeating changes do not occur (p. 151) and that the latest change wins (p. 137); G on an expired certificate naming a later date (p. 98), on history of state (p. 74) and on "time of access" being the start of the checks (p. 94); HC on two meanings of `says` (5.2); AR's "poaching" example (pp. 14-15); DM's dates (p. 5); L on roles, `except` names and lifetimes of premises.

## What this changes in the earlier rounds

The two files name one earlier dossier, "the round-two dossier on norms", with no file name. By its name in the folder it is `/tmp/claude-0/s/394193438995/scratchpad/foundations/dossier-2/r2-norms-and-revision.md`; that file was not opened, so the match is inferred.

| Statement of the earlier round | What this reading does |
|---|---|
| It marked GR's definitions as unread | **Confirmed as right, and still true.** GR was not reached in round three either |
| What it wrote from prior knowledge on annulment (gone, conclusions removed with it) and abrogation (gone from now on, conclusions already drawn may stay) | **Neither confirmed nor overturned.** The first reader finds that the table built from K and A agrees with it; the second reader finds nothing giving GR's own statement on conclusions already drawn. Keep it marked "not confirmed in the source" |

No statement of a round-one dossier is mentioned. Nothing earlier is overturned by name.

## Competing positions that would change the foundation

1. **Is withdrawal inside the logic or outside it?**
   - *Outside*: G's remark (p. 7), with a revocation list checked by machinery. Cost: the logic says nothing about change; correctness rests on a list assumed current.
   - *Inside*: GR's programme as reported by K, OG and RP; OG's rules about rules. Cost: a logic in which rules are themselves concluded and defeated, and in OG's form the ambiguity of "not in the system" against "removed".
   - *Between*: K, where rules generate change events that lead to a new version. Cost: every version kept, and every query must say which one.

2. **Is passing authority on built in, or granted case by case?**
   - *Built in*: L adopts the general hand-off axiom, while preferring only some instances. Cost: for a group, any member could admit others.
   - *Case by case*: ABLP adopts no such general axiom; HC makes it optional. Cost: each right to pass authority on must be stated.

3. **What is "speaks for"?**
   - *The strong relation* `A = A ∧ B`: L and ABLP. Cost: stronger than many uses need.
   - *The weaker relation* "whatever A says, B says": described by ABLP and left out for minimality; G's full delegation has this form. Cost: a second relation, or loss of what the strong one gives.

4. **Does delegation have one meaning?**
   - *A definite operator*: L gives `B for A` "a precise meaning". Cost: it fixes a convention, and the name does not prove a grant.
   - *Several kinds*: G discusses four. Cost: each delegation must say which it is.
   - *Policy or convention*: ABLP p. 24. Cost: no operator can be foundational; the organisation's convention must be recorded.

5. **Must the delegate accept?**
   - *Two acts*: L's main scheme. Cost: two records per delegation.
   - *One grant*: L footnote 25 and ABLP p. 25. Cost: "less explicit".

6. **What does `says` mean?** (HC 5.2, first reader only.)
   - *What p believes*: HC. The axiom "if φ, then p says φ" is then arguably invalid for state p may not know.
   - *What follows once p's statements are added to the checker's own*: CDD, as HC reports. The axiom is accepted. Cost of choosing either: an axiom good for one is wrong for the other. Cost of merging: false conclusions about who knows what.

7. **Is permission a belief or a separate verdict?**
   - *A belief*: ABLP; a match on the list yields `s` by an assumption of trust. Cost: "is permitted" and "is accepted as true" share one form.
   - *A separate thing*: the first reader's split; **no source read holds it**. Cost: a further basic notion, to be argued for.

8. **How are outdated rights stopped?**
   - *Expiry, countersigning, forgetting keys*: L. Cost: refresh traffic; work stops when the source is down; the delegation of long-running jobs was not worked out (L p. 32).
   - *Carried conditions and a list of rules used, tested at each use*: G. Cost: a revocation list that must be current, and a part not built. AR notes that such messages may arrive late.

9. **How many dates, and on what?**
   - *Two time lines on the legal system*: GR, by K's report. *Version and state, with an effective time in each change*: K. *When recorded, when in the legal order, and which facts it governs*: DM. *Validity of a certificate and the interval named inside it*: G. Cost of too few: a backdated rule cannot be told from an old one (first reader's argument). Cost of more: each must be recorded and asked for.

10. **After a backdated withdrawal, is everything worked out again, or do some effects stay?**
    - *Worked out again in a new version*: K. *All or some earlier effects stay, for some operations*: the earlier papers of GR's group, by A's report. Cost of the second: somebody must decide which effects. Neither says what to do about acts already done in the world.

## Serves

| Main result | Serves |
|---|---|
| Speaks for: definition and weaker relation kept apart (C1, S1, S15) | P2, P8 |
| `says` attributes a statement; it does not guarantee an utterance (C2) | P2 |
| Two meanings of `says` (HC 5.2, first reader only) | P2, P8 |
| `controls`: trusted on a particular matter (S3, S12) | P2, P8 |
| Hand-off: built in or case by case (C3, S2) | P2, P8 |
| Delegation: several kinds; acceptance optional; meaning set by convention (C4, C8, S4, S5) | P2, P8 |
| Limits on passing authority on (C9) | P2, P4 |
| A grant carries a checkable proof; a refusal does not (C5) | P4 |
| No general decision procedure; restricted forms only (S6) | P4, P6 |
| Time left out of L and ABLP; several means against outdated rights; valid against usable (C6, C7, S7) | P5 |
| Proof early, conditions tested at use (C10) | P4, P5, P6 |
| Carry the rules used and refuse if one is withdrawn; not built (C11) | P4, P5, P7 |
| Withdrawal inside or outside the logic (C12, S13) | P7, P8 |
| Annulment, abrogation, derogation (C13, C15, S8, S9), GR unread | P2, P7 |
| Two time lines; new version, old one untouched (C14, C16) | P1, P7 |
| Validity of a rule change against duties about it (S10, S14) | P2, P7 |
| Ordinary meaning and intention | none: no source here serves P3 |
