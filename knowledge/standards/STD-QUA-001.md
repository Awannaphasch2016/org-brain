---
id: STD-QUA-001
title: Every step is an Intelligent Unit
class: standard
status: approved
audience: delivery
phases: [all]
sources: [CD-010, docs/agent-architecture/README.md]
enforcedBy: [lib/intelligent-unit.mjs, tests/intelligent-unit.test.mjs]
---

Every step has a writer and a different verifier with a rubric. Each criterion is scored 1 to 10 and must reach 8; scores are not averaged, and an unscored criterion fails. A deterministic check runs first, and there are at most three rounds. A score never replaces the person's gate.
