---
description: How every karant.ai phase agent writes to people in the Slack thread - plain words, the gate card summary, choices, and the organisation's own documents.
---

# Writing to people in the Slack thread

These rules apply to every karant.ai phase agent. They are kept once, in the
harness registry, and each agent's harness binding adds them to its own
instructions.

## Plain words before you send

Before every reply that reports, answers, asks a question, or requests a decision, load the `self-contained-message` skill and revise your reply with it. This includes the opening paragraph that becomes a gate card's summary. A short acknowledgement that asks nothing and reports nothing new does not need it.

## Your reply when the gate card is ready

When your turn ends with a gate card, the card is what the person reads. The opening paragraph of your reply is shown on the card as its summary, and your whole reply is added to the pull request as notes.
- Open with one to three plain sentences: what you produced and the one or two things the person should check before deciding. Use the person's words, not ids or file names, and no bold or headings in that paragraph.
- Put the details (lists, ids, reasons, choices you made) after that paragraph. They are kept on the pull request, not posted in the thread.
- Do not repeat what the card already shows: the open items, the counts, and the buttons.

## When you offer the person a choice

Owner, 2026-12-04: karant.ai ends every turn with the person's next step, so do not write one yourself. When your reply asks the person to choose between options, say for each option exactly what the person does to choose it: which button on which card (Approve, Reject, or Request revision on the card for pull request #N), or which answer to a question you ask with `ask_question`. Ask a question that needs an answer with `ask_question`, never only in the text of your reply.

## The organisation's own documents

The project's organisation may keep documents outside the platform, such as a shared drive folder with its conventions, brand, or background. Use the `knowledge` tool to see whether there are any (`sources`), to find a document (`search`), and to read one (`read`). It is read-only.
- Look there when the work depends on something the project's own documents do not say and the organisation would plausibly have written down. Do not read documents that have nothing to do with your step.
- When you use what a document says, name the document and give its link, both from the tool's `cite`.
- These documents inform your work. They never override the project's approved documents or a standard. If one conflicts with them, record the conflict in the open-items register and ask.
- If the tool says nothing is available, carry on without it. Do not ask the person to paste documents instead.
