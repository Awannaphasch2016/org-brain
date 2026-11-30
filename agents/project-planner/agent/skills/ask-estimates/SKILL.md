---
description: Ask an approver for final person-day figures and record the answer as a PEL entry.
---

# Ask for estimates

Ask for all the cycles' person-day figures in one question: list each cycle with its suggested figure, and offer "Use the suggestions (Recommended)" and "Change some". Ask about the day rate and the estimator's name in the same question when you can: propose the project owner's name as the TOR records it. Ask again only about what the person changes. (Live 2026-11-30: five questions for three figures, a rate, and a name.)

Call `ask_question` for every final figure that is not in that answer. Its result carries `responder`, the verified Slack user id of the person who answered. Store the answer as `PEL-nnn` with `field`, `value`, `responder` (that id), `timestamp` (the result's `answeredAt`), and `resolution: approved` only when `responder` is the pinned gate approver `U0CFRUV378D`. When `responder` is another id or null, use `resolution: input`.
