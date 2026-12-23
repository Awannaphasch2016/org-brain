N3 | FIRST: request_trace_id / SECOND: eve_trace_id | glossary "Request trace id" (avoid: correlation id, trace id alone) and "Eve trace id" (the id Eve passes when a session starts) | sure
R6 | FINISHED: no / TITLE: D | page Situation ("asks a question", "delivered nothing and posted no approval card", "did not fail"); glossary "Stop reason": "Stopping is not finishing" | sure
CH1 | WAITING: CANNOT TELL / MISSING: B | page Situation (waiting = the app's newest message is the unfinished notice); lib/phase-watch.mjs lines 48-52: the messages must be read before the thread is known to be waiting | sure

Doubts
- CH1: conversations.replies is called twice (lines 48 and 55). A failure at line 55 would mean the thread had been found waiting (line 42). The log line does not say which call failed. A second call with the same arguments failing invalid_arguments after the first succeeded is unlikely, so I do not treat this as a fault in the page.

What I had seen before
nothing
