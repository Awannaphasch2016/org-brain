---
id: STD-DEV-003
title: Only the newest run of a required check counts
class: standard
status: approved
audience: delivery
phases: [implementation, testing]
sources: [F-013, README.md]
enforcedBy: [lib/gate-decision.mjs, tests/gate.test.mjs]
---

Only the newest run of each required check counts. A build or test gate also waits for the project's own check.
