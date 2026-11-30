---
id: STD-SEC-005
title: The build reaches nothing but the npm registry, and agents never deploy
class: standard
status: approved
audience: delivery
phases: [implementation, testing, uat, release]
sources: [CD-019, knowledge/guidelines/implementation.md, knowledge/guidelines/release.md]
enforcedBy: [lib/run-config.mjs, lib/implementation.mjs]
---

The sandboxes that install or run project code reach the npm registry only, for a frozen-lockfile install (CD-019); until that change lands they have no network. Commands that deploy, push, or fetch anything else are refused. Agents never deploy.
