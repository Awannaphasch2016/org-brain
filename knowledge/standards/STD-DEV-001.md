---
id: STD-DEV-001
title: One commit per feature issue, tests first
class: standard
status: approved
audience: delivery
phases: [implementation]
sources: [knowledge/guidelines/implementation.md]
enforcedBy: [lib/implementation.mjs, tests/build-phase.test.mjs]
---

Each feature issue is one commit, built in dependency order, and made only when the project's tests pass. The tests check the issue's acceptance statement.
