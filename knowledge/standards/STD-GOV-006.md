---
id: STD-GOV-006
title: Only a tool changes project state
class: standard
status: approved
audience: delivery
phases: [all]
sources: [F-035, F-036]
enforcedBy: [agents/specification/agent/tools/open_items.ts, lib/open-items.mjs]
---

A change to project state counts only when a tool makes it and the gate can see it. A block an agent reports must be in the register at the pull request's head. An agent that has finished its unit does not edit the register (the Specification agent's register tool is read-only).
