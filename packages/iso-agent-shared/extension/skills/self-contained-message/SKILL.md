---
description: Check and revise a reply to the person in the Slack thread before sending it, so it can be understood on its own. Use before every reply that reports, answers, asks a question, or requests a decision, including the opening paragraph that becomes a gate card's summary. Not needed for a short acknowledgement that asks nothing and reports nothing new.
---

# Self-contained message check

The person reading the thread has not seen your work, your tools' output, the project's files, or your internal labels. They read on a phone or beside other work. Write for that reader. The goal is a reply that stands on its own, not a longer one.

## Checklist (every item must pass)

1. **Stands on its own.** Someone who saw none of the earlier work understands what happened, why it matters, and what it affects. No "as discussed" or "the earlier issue" without saying what it was.
2. **Every id explained or removed.** The project's ids mean nothing to the reader: requirement and acceptance ids (FR-…, NFR-…, AC-…), open items (OI-…), defects (D-…), issues (ISS-…), proof checks (P-…), company entries (STD-…, CD-…, DEF-…, L-…), file names and branch names. Give each one its meaning in a few plain words the first time, for example "AC-055 (a person reviews accessibility)", or leave it out. Prefer the meaning alone when the id adds nothing for the reader. Ids are fine in the details kept on the pull request.
3. **Nothing critical left out.** The key facts, constraints, and the reason behind each conclusion are in the reply.
4. **Facts, assumptions, and recommendations kept apart.** Say where a fact comes from (the test run, the register, the person's answer). Label an estimate or assumption as one. Mark your recommendation as yours. Never present a guess as a fact.
5. **Decisions ready to make.** Each decision says what is being decided, the realistic options with a one-line trade-off each, your recommendation and why, and exactly how the person picks each option: which button on which card, or which answer to the question you ask with `ask_question`.
6. **Short and plain for Slack.** Lead with the answer or the decision. Short paragraphs or a short list; no headings or tables in the thread. Long lists, ids, and reasons go on the pull request as notes, and the reply says they are there.

## Revise loop

1. Read the draft as the person would, with none of your context.
2. Fix every item that fails: explain or remove the id, add the missing context, label the assumption, say how each option is picked.
3. Cut padding, repetition, and descriptions of your own process.
4. Check again. Send only when every item passes.

## Self-test

Could the person act on this today without asking a follow-up question?
