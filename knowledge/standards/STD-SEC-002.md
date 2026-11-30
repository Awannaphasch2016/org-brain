---
id: STD-SEC-002
title: Slack access is a fail-closed allowlist
class: standard
status: approved
audience: delivery
phases: [all]
sources: [README.md, AGENTS.md]
enforcedBy: [lib/authz.mjs, scripts/knowledge.mjs, scripts/knowledge.test.mjs]
---

Slack access is an allowlist of channels and users. An empty allowlist denies everyone. Direct messages are off. A channel never uses `{ auth: null }`.
