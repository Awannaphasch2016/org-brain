---
id: STD-SEC-005
title: Sandboxes have no network except the project's registries during an install, and agents never deploy
class: standard
status: approved
audience: delivery
phases: [implementation, testing, uat, release]
sources: [CD-028, knowledge/guidelines/implementation.md, knowledge/guidelines/release.md]
enforcedBy: [lib/run-config.mjs, lib/implementation.mjs]
---

Every agent sandbox opens with no network. An install opens only the package registries of the project's approved stack, for that one command, through the platform's tools (CD-028). Commands that deploy, push, or fetch anything else are refused. Agents never deploy.
