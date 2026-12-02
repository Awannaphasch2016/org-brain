---
id: STD-GOV-002
title: Agents open pull requests and never merge
class: standard
status: approved
audience: delivery
phases: [all]
sources: [AGENTS.md, README.md]
enforcedBy: [lib/github.mjs, lib/gate-decision.mjs, tests/merge-guard.test.mjs]
---

Agents open pull requests and never merge them. The gate merges the exact commit that was approved, and the baseline is recorded after the merge.
