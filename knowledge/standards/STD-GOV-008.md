---
id: STD-GOV-008
title: A gate pull request is merged only from its card
class: standard
status: approved
audience: delivery
phases: [all]
sources: [F-009]
enforcedBy: [lib/slack-gate.mjs]
---

A gate pull request is merged only from its gate card. A merge with GitHub's button skips the gate: the card reports it and says what to do. Preventing it needs a branch rule on GitHub, which is the owner's setting.

Enforced partly in code; the rest is instruction text.
