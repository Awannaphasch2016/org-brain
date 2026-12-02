---
description: Write the closure report with the outcome, every open item handed over with an owner, and the run's lessons learned.
---

# Write the closure report

Write `projects/<id>/docs/closure-report.md`:

```
# Closure report: <project>

## Outcome

What was delivered (source and docs, not deployed), and the UAT result: how many in-scope items and acceptance criteria were met.

## Open items handed over

- IS-006 (partly met): what remains. Owner: <person or role>. Next step: <action>.
- D-001 (minor defect, open): what it affects. Owner: <person or role>. Next step: <action>.

## Lessons learned

Group the findings by where they should have been caught (TOR, plan, SRS, architecture, build, testing, UAT, delivery, platform). Cite each by id (F-001 ...). Name the open ones as inputs to the next improvement of ISO Workflows.

## Proposed lessons

- New: <the lesson in one sentence> (F-0nn, F-0nn).
- L-001: <what this project adds to an existing lesson> (F-0nn).
```

Proposed lessons are for the company's organizational brain. Read the lessons in `/workspace/knowledge/index.json` first. Propose a new lesson only for a pattern no existing lesson covers; otherwise name the existing lesson and say what this project adds. Each line cites this project's findings. If nothing is worth proposing, write "No lessons proposed." You never write to `knowledge/`: the owner promotes a lesson by merging a pull request.

Rules:
- Every handover item from `load_closure_workspace` is on its own line with `Owner:`.
- Every finding in findings.md is cited by id under Lessons learned.
- Every line under Proposed lessons starts with `- New:` or `- L-nnn:` and cites at least one finding.
- Do not write a `## Record` section; the tool adds it.
- Do not claim a deployment, an environment, or a URL.
