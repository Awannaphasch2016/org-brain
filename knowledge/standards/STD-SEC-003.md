---
id: STD-SEC-003
title: Gate approvers come from the phase's named, eligible people; nothing else widens them
class: standard
status: approved
audience: delivery
phases: [all]
sources: [README.md, CD-022]
enforcedBy: [lib/owner-guard.mjs, lib/authorize.mjs, lib/gate-actions.mjs, tests/member-gate-approvals.test.mjs, tests/company.test.mjs]
---

Owner, 2026-12-18: members approve gates within their role. A gate is decided by the people named for that phase of the project whose role is eligible for it; a phase nobody is named for is decided by nobody. Without the platform's database, the owner (`U0CFRUV378D`) alone decides. No environment variable or data file can widen either list; a deny list can only narrow it. Only the platform owner may switch an organisation's approval rules off, or change who approves a project's steps while its run is open, from its start until its Closure is approved (`lib/owner-guard.mjs`). The release gate's approver's Approve is what deploys a project's production (CD-022, STD-GOV-010).
