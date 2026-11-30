---
id: STD-GOV-001
title: A person approves every gate
class: standard
status: approved
audience: delivery
phases: [all]
sources: [CD-009, README.md, CLAUDE.md]
enforcedBy: [lib/gate-actions.mjs, lib/slack-gate.mjs, tests/gate.test.mjs]
---

A person approves every gate. Only the pinned gate approver's click on the gate card counts. A bot or assistant click, or a Slack message, is never an approval.
