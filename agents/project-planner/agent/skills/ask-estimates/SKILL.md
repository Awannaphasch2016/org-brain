---
description: Ask an approver for final person-day figures and record the answer as a PEL entry.
---

# Ask for estimates

Call `ask_question` for every final figure. Its result carries `responder`, the verified Slack user id of the person who answered. Store the answer as `PEL-nnn` with `field`, `value`, `responder` (that id), `timestamp` (the result's `answeredAt`), and `resolution: approved` only when `responder` is the pinned gate approver `U0CFRUV378D`. When `responder` is another id or null, use `resolution: input`.
