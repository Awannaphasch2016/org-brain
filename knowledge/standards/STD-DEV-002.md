---
id: STD-DEV-002
title: A project owns its code and its check
class: standard
status: approved
audience: delivery
phases: [implementation, testing]
sources: [F-012, F-016, F-022, README.md]
enforcedBy: [scripts/project-ci.mjs, .github/workflows/project-ci.yml, scripts/project-ci.test.mjs]
---

A project owns its `src/`, `tests/`, `ci.json`, and `package.json`. `ci.json` is written from the architecture's technology decisions. The project check runs from a copy of the project folder with the project's own commands, and runs `tests/system/` when it exists.
