# Three chosen tasks for the test of use

Three tasks that were **chosen, not drawn**. They restore three properties that the random draw lost, and are to be reported apart from the drawn ones. The design is `research/reasoning-to-decision-2026-12/use-test/DESIGN.md`, read at commit `61978de`. Nothing has been run, by a model or otherwise, and no sheet has been confirmed.

**Do not give `sheets/`, `second-reader/`, `LEAK-CHECK.md` or this file to an AI that does the tasks.** They hold the answers. The second reader of CH2 gets only the part of `CH2-questions.md` between the lines.

| Task | Property it restores | Event behind it | What settles the answer |
|---|---|---|---|
| CH1 | Only CANNOT TELL is right (from outline U2) | 30 Nov 2026: a job that posts late results could not read a Slack thread. Pull request 165 (commit `63e3f5b`) made it log why; pull request 166 quotes the log line and fixes the cause | The code at `63e3f5b`: the read fails before the thread's messages are looked at. L-105: a failed call is never treated as an empty result |
| CH2 | A record a second AI reader must be able to act on (from outline W2) | 14 Dec 2026: walkthrough 9, issue 542. Every approval card was decided by an AI acting for the owner | Issue 542, comments 7696737853, 7697020774 and 7707499005; Mei's profile, "Who approved", at `26d17de` line 28 |
| CH3 | One sense is right, nothing is ambiguous (from outline S3) | 15 Dec 2026, Bangkok: pull request 568 (commit `91522a9`) revised the setup guide and gave its "agent" the settled name | That commit, line 10 of the guide; the guide's own link to the rules page; the same address to disable the agent on both pages |

A script took every quotation from the commit or the comment by line number, checked that each source line in the sheets holds the quoted text, that each sheet accepts its own expected answer, and that each glossary entry named exists at `26d17de`.

## Departures from the outlines

1. **CH1 asks about one thread, not how many threads were waiting.** The one log line quoted in pull request 166 names one thread, so a count would have two things missing and no single right letter. The two tempting wrong answers remain: "no", because nothing was found, and "yes", because the job was reading it.
2. **CH3 uses the word "agent", not "grant".** The glossary warns that "agent" alone has three meanings, so this is where a reader with the vocabulary is most likely to see a difference that is not there. I also found a dated event for it and none for "grant". The rules page is also text 2 of task S2, quoted there at another commit.
3. **CH2 has a fifth question,** on what the owner pressed. It is the fact left out of the second example.

## What I am unsure of

| Task | Why |
|---|---|
| CH1 | Pull request 166 says elsewhere that the SRS step had waited for "continue" twice that day. Somebody who has read it could think the thread was waiting. That was before this logging existed and says nothing about this run, and it is not on the page. |
| CH1 | The code reads the thread a second time after it has found a notice (line 45). If that second read had failed, the thread was waiting. The line does not say which read failed. This is a further reason for CANNOT TELL, and a strict reader may use it to argue for "yes". |
| CH1 | The reply is two lines, not the bare "CANNOT TELL" and a sentence that the text before every page asks for. The scoring code needs the two lines. A bare CANNOT TELL is scored wrong; the confirmers should rule on that. |
| CH2 | Question 2 is the hard one. The AI that decided held a key and a grant from the owner, but it ran inside the session of Zane, a platform agent (comment 7707499005). So "an AI that builds Org Brain" is not absurd as a fact about the session. Zane's letter and Mei's profile both settle which kind to credit. The page does not mention the session, so the question is closed for a reader of the page. |
| CH2 | The limit of 80 words is the design's. The complete example has 78. A good record of 85 words is scored wrong; the confirmers may prefer a little room. |
| CH2 | "From an AI" without saying which kind is scored as not said. Whether a second reader keeps to that is what the first example cannot show, because it names the kind. A third example would test it. |
| CH3 | The material explains itself, so the AI without the vocabulary will probably be right. The task can show harm from the vocabulary, and hardly any gain. |
| CH3 | The guide also says "a Claude session". Strictly, the session does the reading and the registered agent is the name and key it acts under. The two pages still mean the same thing by "agent". |

## Made up to put the question

The facts are real. These parts of the situations are not: that somebody fills in a field for the run (CH1), that the record is requested in this form (CH2), and that somebody must say beforehand whether the guide needs a note (CH3).

The pages say "AI worker", as the twenty earlier pages do. "Platform agent" and "phase agent" are the glossary's words and would hand part of the vocabulary to the arm that has none.
