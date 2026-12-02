---
id: SK-load-knowledge
title: Load the approved guidelines and company knowledge for the phase
class: skill
status: approved
audience: delivery
phases: [all]
sources: [lib/skills/load-knowledge.mjs, CD-013]
---

Every phase agent loads this skill first. It reads the manifest, the guidelines for the agent's work, and `/workspace/knowledge/index.json`, which lists the standards, decisions, defaults, lessons, design systems, and skills packaged for the agent's phase. It tells the agent to follow every standard, treat defaults as proposals, act on the lessons, and cite an entry by id when it shapes the work.

The text is written once, in `lib/skills/load-knowledge.mjs`. Each agent's `skills/load-knowledge.ts` builds its copy at build time with its phase and guidelines.
