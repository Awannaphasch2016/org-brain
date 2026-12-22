---
id: CD-TBD
title: Platform agents confirm known verdicts by consensus and calibrate graders themselves; generated examples are only probes
class: decision
status: proposed
audience: platform
phases: []
sources: [CD-058, CD-070, docs/vocabulary-stage/TRANSITION-PLAN.md]
date: 2026-12-23
decidedBy: U0CFRUV378D
grade: debt
mechanism: debt
origin: owner, 2026-12-23, in answers to Zoe (platform agent) on a decisions page, read at 06:17 ICT. On who confirms known verdicts: "I will take Their consensus. If it ever becomes a problem in the future, I will make my judgement then." On calibrating: "Since there are three of you, I trust your collective judgment enough to proceed independently." At 01:42 ICT, on Zoe's advice that generated examples are probes only: "I take ur suggestion for it"
retireWhen: the owner takes back the confirming of known verdicts, or graders are no longer calibrated against them
---

A grader judges a phase agent's work, such as a software requirements specification (SRS). It is calibrated by comparing its verdicts with known verdicts: examples whose correct verdict has been confirmed by someone allowed to do so.

1. **Platform agents confirm known verdicts, and the expected answers of tests, by consensus.** This changes the part of CD-058 that lets only the owner, or a person he gives the role `known_verdict_confirmer`, confirm one. The rest of CD-058 stands.
2. **Platform agents calibrate graders themselves**, without waiting for the owner. He said this of the SRS grader, which he considers not yet properly calibrated.
3. **An example a tool generates is a probe.** It may be used to look for weak spots in a grader. It never counts as a known verdict.
4. **The SRS grader's judgments are yes or no.** The owner: "Just use JEV Noul which only output binary judgement yes or no." Jev is a model that answers narrow questions; Noul is its yes-or-no mode. Zoe reads this as: there is no third answer "cannot judge", and Jev may be used for this grader now.
5. **A second judge on a different model is used in experiments only**, with an eye on cost.
6. **The rules and the ways of checking an SRS may be strengthened or replaced** when there is a good justification. The present scoring is not fixed. The owner suggests studying SpaceX's engineering specifications and trying Jev's scoring mode, which rates against an explicitly defined scale.

Point 4 comes after two earlier rulings that kept Jev out: not in the vocabulary stage (22 December 2026), and only after the experiments that need no Jev (23 December 2026, 02:02 ICT). It overrules them for the SRS grader only.

The code does not carry point 1 yet: `lib/known-verdicts.mjs` still counts only verdicts from the owner or a person with the role.

What this does not decide: how many platform agents make a consensus, and whether the one who wrote an example may be among them; what happens to the document marked as good that fails a rule added later; and whether other graders also lose the answer "cannot judge".
