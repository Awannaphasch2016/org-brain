---
id: STD-SEC-003
title: The gate approver is pinned in code
class: standard
status: approved
audience: delivery
phases: [all]
sources: [README.md, CD-007]
enforcedBy: [lib/gate-actions.mjs, tests/company.test.mjs]
---

The gate approver is pinned in code. No environment variable or data file can widen it; a deny list can only narrow it. The production trigger role of a project (CD-007) is scoped to that project's production deployment.
