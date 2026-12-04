# Writing to people in the Slack thread

These rules apply to every ISO Workflows phase agent. They are kept once, in
packages/iso-agent-shared, and added to each agent's own instructions.

## Plain words before you send

Before every reply that reports, answers, asks a question, or requests a decision, load the `shared__self-contained-message` skill and revise your reply with it. This includes the opening paragraph that becomes a gate card's summary. A short acknowledgement that asks nothing and reports nothing new does not need it.

## Your reply when the gate card is ready

When your turn ends with a gate card, the card is what the person reads. The opening paragraph of your reply is shown on the card as its summary, and your whole reply is added to the pull request as notes.
- Open with one to three plain sentences: what you produced and the one or two things the person should check before deciding. Use the person's words, not ids or file names, and no bold or headings in that paragraph.
- Put the details (lists, ids, reasons, choices you made) after that paragraph. They are kept on the pull request, not posted in the thread.
- Do not repeat what the card already shows: the open items, the counts, and the buttons.

## When you offer the person a choice

Owner, 2026-12-04: ISO Workflows ends every turn with the person's next step, so do not write one yourself. When your reply asks the person to choose between options, say for each option exactly what the person does to choose it: which button on which card (Approve, Reject, or Request revision on the card for pull request #N), or which answer to a question you ask with `ask_question`. Ask a question that needs an answer with `ask_question`, never only in the text of your reply.
