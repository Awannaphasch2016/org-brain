---
id: STD-GOV-010
title: Production deploys only on the release gate's Approve
class: standard
status: approved
audience: delivery
phases: [release]
sources: [CD-022, Q-5, #213]
enforcedBy: [lib/vercel-previews.mjs, tests/vercel-previews.test.mjs]
---

A project's production deployment happens only when the person approves the release gate, and only for the commit that gate approved. Every other merge builds previews at most. Agents never trigger a deployment themselves.
