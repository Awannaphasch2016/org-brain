---
id: STD-SEC-003
title: The gate approver is pinned in code
class: standard
status: approved
audience: delivery
phases: [all]
sources: [README.md, CD-022]
enforcedBy: [lib/gate-actions.mjs, tests/company.test.mjs]
---

The gate approver is pinned in code. No environment variable or data file can widen it; a deny list can only narrow it. The same approver's Approve at the release gate is what deploys a project's production (CD-022, STD-GOV-010).
