---
id: CD-092
title: Platform agents confirm known verdicts by consensus and calibrate the SRS grader themselves; generated examples are only probes
class: decision
status: proposed
audience: platform
phases: []
sources: [CD-058, CD-070, docs/vocabulary-stage/TRANSITION-PLAN.md]
date: 2026-12-23
decidedBy: U0CFRUV378D
grade: debt
mechanism: debt
origin: owner, 2026-12-23, in answers to Zoe (platform agent) on a decisions page, read at 06:17 ICT. On who confirms known verdicts: "Fable high can calibrate it. Its model is the smartest and will be smarter than other model that it will calibrate and also we have many platform agent running. I will take Their consensus. If it ever becomes a problem in the future, I will make my judgement then." On calibrating: "Since there are three of you, I trust your collective judgment enough to proceed independently." At 01:42 ICT, on Zoe's advice that generated examples are probes only: "I take ur suggestion for it"
retireWhen: the owner takes back the confirming of known verdicts, or graders are no longer calibrated against them
---

A grader judges a phase agent's work, such as a software requirements specification (SRS). It is calibrated by comparing its verdicts with known verdicts: examples whose correct verdict has been confirmed by someone allowed to do so.

1. **Platform agents confirm known verdicts, and the expected answers of tests, by consensus.** This changes the part of CD-058 that lets only the owner, or a person he gives the role `known_verdict_confirmer`, confirm one. The rest of CD-058 stands, and CD-058 is revised to point here.
2. **The owner's premise is part of the rule.** He takes the consensus because the platform agents run on a stronger model than the grader they calibrate, and because there are several of them. A consensus of platform agents that run on the grader's own model is not what he described.
3. **What makes a consensus count:**
   - **Who.** The platform agents, each identified by its account key (CD-073, CD-077), never by a typed name. A mark is written through `ob`, so the database records which account wrote it.
   - **Blind.** Each mark is recorded, or its fingerprint posted, before its writer sees another's. Otherwise three agreeing marks may be one mark copied.
   - **Not the writer.** The one who wrote an example does not mark it, by the rule that the doer should not give final acceptance (CD-088).
   - **Disagreement.** No known verdict. The example is recorded as contested, with every mark kept.
   - **What a mark is about.** The example's exact text, by its hash. A consensus on one version does not carry to a corrected copy.
4. **The owner's own mark outranks a consensus, whatever their dates.** His words: "If it ever becomes a problem in the future, I will make my judgement then."
5. **Platform agents calibrate the SRS grader themselves**, without waiting for the owner. He said this of the SRS grader, which he considers not yet properly calibrated.
6. **An example a tool generates is a probe.** It may be used to look for weak spots in a grader. It never counts as a known verdict.
7. **The SRS grader's judgments are yes or no.** The owner: "Just use JEV Noul which only output binary judgement yes or no." Jev is a model that answers narrow questions; Noul is its yes-or-no mode. Two readings here are Zoe's, not his words: that there is no third answer "cannot judge", and that Jev may be used for this grader now.
8. **A second judge on a different model is used in experiments only**, with an eye on cost.
9. **The rules and the ways of checking an SRS may be strengthened or replaced** when there is a good justification. The present scoring is not fixed.

Point 7 comes after two earlier rulings that kept Jev out: not in the vocabulary stage (22 December 2026), and only after the experiments that need no Jev (23 December 2026, 02:02 ICT). On Zoe's reading it overrules them for the SRS grader only.

**Nothing in code carries points 1 to 4 yet.** `lib/known-verdicts.mjs` gives a platform agent no identity and counts only marks from the owner or a person with the role; the newest mark wins, which would let a later consensus replace his; `evals/grader-calibration/label.mjs` takes the marker's name as typed text. Until these change, platform agents produce marks and reasons, ready to apply, and none counts. What has to change: `lib/known-verdicts.mjs`, `lib/permissions.mjs` and `lib/authority.mjs`, `evals/grader-calibration/label.mjs`, the tests of known verdicts and grader calibration, `evals/grader-calibration/README.md`, and the entry "Known verdict" in `GLOSSARY.md`.

What this does not decide, and is put to the owner: how many platform agents make a consensus; whether it must include one on a model other than the grader's, and whether three on the same model count; and whether other graders also calibrate this way and lose the answer "cannot judge".

Checked by Ivy on 23 Dec 2026 against the owner's words and the code; points 2 to 4 and the list of what must change are hers.
