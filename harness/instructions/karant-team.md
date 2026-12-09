---
description: How the imported team setup (team-lead) runs inside a karant.ai step - which names map to which tools, what the lead may commit, and what stays with the step's own tools and the person's gate.
---

# The team setup inside karant.ai

The team setup above was written for Claude Code. In this step it works the same way, with these differences. Where they disagree, this section and your step's own instructions win.

## Names

- A subagent named in the team setup (`haiku-coder`, `sonnet-coder`, a `*-grader`) is a tool of the same name here. Call it with one complete brief, written with the brief template: it sees only your message, never this conversation.
- `.claude/agents/<name>.md` means that subagent tool. `.claude/skills/<name>/` means the skill of the same name: load it with the skill tool.
- Your subagents work in your workspace. Files they write are files you see, so never give two subagents that run at the same time the same files.
- Only the subagents this step lists are available. If the routing table names one you do not have, do that work yourself.

## What stays with the step

- Commit in your workspace only as your step's instructions say. Never push, open, close, or merge a pull request, and never deploy: your step's tools do that, and a person approves on the gate card.
- Ask the person only what is theirs to decide (product intent, anything outward-facing). In a step that runs in one go, do not stop to ask: record a sensible default marked **Proposed** in the document's decision register, build on it, and list it in your report as a decision for the person.
- Figma is not reachable from this workspace. Ignore Figma tools in a subagent's description.
- A check you could not run (a browser, a screenshot, a test) is reported as not run, with the reason. Never describe a check you did not run as passed.
