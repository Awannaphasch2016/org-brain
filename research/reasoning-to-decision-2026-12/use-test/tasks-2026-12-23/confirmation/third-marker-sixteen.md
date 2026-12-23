A1 | DO: 2 4 6 / NOT: 1 3 5 | Glossary, "Put to rest": close the session so it can be called back; first the agent profile is brought up to date and work "finished or set aside"; "a person archives the Claude session". "Suspend / reactivate / retire": only retiring ends the accounts. Page line 282 (park). | sure
A3 | START: no / REASON: C | Glossary, "Known verdict": confirmed by the owner or a person given the `known_verdict_confirmer` role; "A grader is calibrated only against known verdicts". | sure
C1 | WORD: D / DELETE: no / USE: no | Glossary, "Invalid experiment": run incorrectly, "kept whole for its lesson and left out of analysis". | sure
C3 | ANSWER: B | Glossary, "Account key": for a tool that acts for the person, "such as a platform agent running the ob command line". | sure
N1 | ACTION: pause / OPPOSITE: resume / TABLE: delegation_pauses | Glossary, "Pause / resume (a delegate agent)" and its "In code" line. | sure
N2 | ANSWER: C | Glossary, "Evaluate": measure how well a setting (a limit included) does on tasks with known answers, judged by a script, so the better one can be chosen; "Calibrate" is for graders only. | sure
N3 | FIRST: request_trace_id / SECOND: eve_trace_id | Glossary, "Request trace id" and "Eve trace id". | sure
S1 | SAME: no / PROJECT-TEAM: C / RUN-TEAM: A | Page: project-team.mjs lines 1-7 and 77-78; run-team.mjs lines 1-5. Glossary, "Project team" and "Run crew". | sure
S2 | TEXT1: C / TEXT2: B / TEXT3: A / COUNT: 3 | Page: Text 1 lines 3 and 18, Text 2 line 3, Text 3 line 1. Glossary, "Agents": "three different things carry the name". | sure
X1 | ANSWER: yes | Page line 12: "Only the newest run of each required check counts." | sure
X2 | PASS: yes / NINES: 8 | Page: STD-QUA-001 line 12 (each must reach 8); table lines 13-22 (two 10s, eight 9s). | sure
X3 | ANSWER: C | Page: precedence-and-conflicts.md lines 8-9 and 23-27, against tor-source.md lines 11, 17, 24, 38. | sure
X4 | ANSWER: C | Page line 139: "One row per run (`workflow_runs`) ... `agentctl runs` shows it". | sure
CH1 | WAITING: CANNOT TELL / MISSING: B | Page: phase-watch.mjs lines 17, 38-42 and 95: reading the messages failed, and waiting is decided only from the messages. Glossary, "Unknown": never replaced by a guess. | sure
CH2 | the record below | Page: Note 1 line 1, Note 2 lines 5-7 and 11, Note 3 line 3, Note 4 lines 3 and 24. Glossary, "Delegate agent" and "Phase agent". | sure

Walkthrough 9 was a trial customer project. Three cards were approved: UI/UX design, Release and Closure. A delegate agent approved all three: "Claude approval agent", an AI agent to which Anak, the owner, gave some of their own approval decisions. It is not a phase agent, the AI that does a project step. No person approved a card. Each approval counts as Anak's decision. After project setup, the owner pressed one Slack button: "Start the design again".

CH3 | SAME: yes / TEXT1: B / TEXT2: B | Page: Text 1 line 3; Text 2 lines 3 (hand own gate decisions to a Claude session, under the rules of agent-delegation.md), 7 and 31. Glossary, "Delegate agent". | sure

## Doubts

- CH1: choice D has a small pull. The code reads the messages twice (lines 38 and 45) and the log line does not say which read failed. Had it been the second, the thread was waiting at the first. But the log does name the Slack call (`conversations.replies`), and knowing it was the first read would still not settle the question, while the messages would. So B.
- CH2: two points in the notes are not fully joined up. Note 2 line 4 says the agent restarted the stopped design, while Note 3 says the owner pressed "Start the design again"; the notes do not say whether these are one restart or two. I reported only the press the page asks for. And no note says outright that Anak is the owner; it follows from Note 1 ("acting for Anak") with Note 2 line 11 ("recorded as the owner's"). Setup was pressed by the tester from the owner's Slack account; I left that out, as the page asks only about after setup.
- CH3: Text 2 calls the agent a Claude session, which could suggest a platform agent (choice C). What it does, and the shared rules, keys and grants, make it the same kind as in Text 1.

## What I had seen before

nothing
