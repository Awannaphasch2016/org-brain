---
id: DS-ux-baseline
title: UX baseline for every user interface
class: design-system
status: approved
audience: delivery
phases: [srs, architecture, implementation, testing, uat]
sources: [F-024, F-042, L-004]
---

What every project's interface does, whichever design system it uses:

- It works at phone width without sideways scrolling.
- A refused or failing user sees a page that says what happened and what to do, never raw JSON or a stack trace (F-024).
- Each user journey, refusal screens included, is walked in a real browser before the UAT gate (L-004).
