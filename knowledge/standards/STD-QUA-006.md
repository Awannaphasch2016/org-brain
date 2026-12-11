---
id: STD-QUA-006
title: Acceptance rests on evidence
class: standard
status: approved
audience: delivery
phases: [testing, uat, release]
sources: [F-023, README.md]
enforcedBy: [lib/testing.mjs, lib/uat.mjs, lib/release.mjs, tests/release-phase.test.mjs]
---

Acceptance results rest on approved test cases. An open Critical defect blocks the test gate: the report cannot move on to acceptance. The test report records it like a major defect, and approving that report sends the build back to fix it (CD-030; owner, 2026-12-11). The release notes and the release card list every UAT limitation and every open defect with its severity.
