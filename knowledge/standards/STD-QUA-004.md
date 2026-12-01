---
id: STD-QUA-004
title: Technology is decided at the architecture gate
class: standard
status: approved
audience: delivery
phases: [architecture, implementation]
sources: [F-004, F-022, F-037, CD-028, knowledge/guidelines/architecture-design.md]
enforcedBy: [lib/run-config.mjs, lib/architecture-validate.mjs, tests/architecture-phase.test.mjs]
---

The architecture decides the runtime, framework, storage, production sign-in, UAT hosting and sign-in, release hosting, and the install and test commands. No row is deferred, each is decided by a person, and the build must be able to install, run, and test the stack in its sandbox (CD-028). The project's `ci.json` is written from these rows.
